// TODO
// CURRENT
// DONE
// link hover/active style
// mode megamenu
// submenu offset
// search
// nav panel height
// pinned/unpinned state
// nav inline/panel check and switch
// style panel meu
// nav panel submenus navigation

module.exports = function(){
    let Header = Object.getPrototypeOf(fw).Header = class Header extends fw.Component{
        static {
            this.debug = false;
            this.createdAt  = "3.0.0";
            this.lastUpdate = "3.0.0";
            this.version = "2.0.0";
            this.tpl = utils.htmlToNode(require('bundle-tpl:./header.html')).outerHTML;
            this.label_navPanelBackButton = 'Retour';
            this.panelClickOutsideHandler = function(e){
                if (e.target.className.indexOf('header') == -1 && e.target.closest('[class*=header]') == null)
                    document.querySelector('.header__nav__toggler')?.trigger('click');
            }
            this.searchClickOutsideHandler = function(e){
                if (e.target.className.indexOf('header__search') == -1 && e.target.closest('[class*=header__search]') == null){
                    document.querySelector('.header__search ').classList.remove('active');
                    document.body.removeEventListener('click',Header.searchClickOutsideHandler);
                }
            }
            this.panelSubmenuTogglerClickHandler = document.addEventListener('click',(e)=>{
                let toggler = e.target.closest('.panel__toggler');
                if (toggler) {
                    let header = toggler.closest('.header').component;
                    let targetID = utils.normalize(toggler.parentElement.querySelector('*:not(ul)').innerHTML);
                    header.navPanel.querySelectorAll('.panel__item').forEach((panel)=>{
                        panel.classList.remove('active');
                    })
                    header.navPanel.querySelector('.panel__item[data-panel="'+targetID+'"][data-parent="'+toggler.closest('.panel__item').dataset.panel+'"]')?.classList.add('active');
                    
                    toggler.closest('.panel__item').classList.add('trail')
                    toggler.closest('li').classList.add('trail')
                }
            });
            this.panelBackButtonClickHandler = document.addEventListener('click',(e)=>{
                let btn = e.target.closest('.panel__title,.panel__actions .back');
                if (btn) {
                    let header = btn.closest('.header').component;
                    header.navPanel.querySelectorAll('.panel__item,.panel__item li').forEach((el)=>{
                        el.classList.remove('active','trail');
                    })
                    header.navPanel.querySelector('.panel__item[data-panel="'+btn.closest('.panel__item').dataset.parent+'"]')?.classList.add('active');
                }
            });
            // this.describe();
        }

        onCreate(){
            let header = this;
            header.wrapper    = header.wrapper                              ?? header.el.querySelector('.header__wrapper');
            header.nav        = header.nav                                  ?? header.el.querySelector('.header__nav');
            header.logo       = header.logo                                 ?? header.el.querySelector('.header__logo img');
            header.navInline  = header.navInline                            ?? header.el.querySelector('.header__nav__inline');
            header.navPanel   = header.navPanel                             ?? utils.htmlToNode('<div class="header__nav__panel "></div>');
            header.navToggler = header.navToggler                           ?? utils.htmlToNode('<div class="header__nav__toggler"></div>');
            
            header.topbar     = header.el.querySelector('.header__topbar')  ?? false;
            header.search     = header.el.querySelector('.header__search')  ?? false;
            header.lang       = header.el.querySelector('.header__lang')    ?? false;
            header.postnav    = header.el.querySelector('.header__postnav') ?? false;

            header.stick      = header.stick                                ?? header.getData('stick',false);
            header.watchnav   = header.watchnav                             ?? header.getData('watchnav',true);

            // PANEL CONSTRUCT
            header.constructNavPanel();
            header.nav.append(header.navPanel);
            header.nav.append(header.navToggler);

            // NAV INLINE CHECKS FOR MEGAMENU
            header.navInline.querySelectorAll('.megamenu>ul').forEach((megamenu)=>{
                console.log(megamenu);
                if (megamenu.querySelector('.megamenu__img') && !megamenu.querySelector('.megamenu__wrapper')) {
                    megamenu.append(utils.htmlToNode('<div class="megamenu__wrapper"></div>'));
                    megamenu.querySelectorAll(':scope>li').forEach((menu)=>{
                        megamenu.querySelector('.megamenu__wrapper').append(menu)
                    })
                }
            })
            
            // EVENTS
            header.navToggler.addEventListener('click',()=>{
                header.el.classList.toggle('is-open');
                header.isOpen = header.el.classList.contains('is-open');
                if (header.isOpen)
                    document.body.addEventListener('click',Header.panelClickOutsideHandler);
                else
                    document.body.removeEventListener('click',Header.panelClickOutsideHandler);
            })
            window.addEventListener("resize", function(){
                if (header.watchnav) header.navChecker();
            });
            
            if (header.search) {
                header.search.addEventListener('click',(e)=>{
                    if (!header.search.classList.contains('active')) {
                        header.search.classList.add('active');
                        header.search.querySelector('input').focus();
                        document.body.addEventListener('click',Header.searchClickOutsideHandler);
                    }
                })

                header.searchParameter = header.search.querySelector('input').getAttribute('name');
                setTimeout(function(){
                    if (window.location.search.indexOf('?') != -1 && window.location.search.indexOf(header.searchParameter) != -1) {
                        let searchParams = new URLSearchParams(window.location.search);
                        header.search.querySelector('input').value = searchParams.get(header.searchParameter);
                        if (!header.el.classList.contains('is-reduce'))
                            header.search.trigger('click');
                    }
                },1000)
            }


            window.oldScroll = 0;
            if (header.stick == 'scroll') {
                header.registeredTopPosition = 0;
                let el = header.el;
                do {
                    header.registeredTopPosition += el.offsetTop;
                    el = el.offsetParent;
                } while (el);
                let scrollHandler = function () {
                    // console.log('scrollHandler',window.oldScroll,window.scrollY);
                    if (window.oldScroll > window.scrollY) { // going up
                        // console.log(' going up',header.el);
                        header.el.classList.remove('is-unpinned');
                        header.el.classList.add('is-pinned');
                        if(window.scrollY == 0){ // is at top
                            header.el.classList.remove('is-pinned');
                            header.el.classList.remove('is-unpinned');
                        }
                    } else if (window.oldScroll < window.scrollY) { // going down
                        // console.log(' going down',header.el);
                        if (window.scrollY > (header.registeredTopPosition) && !header.el.classList.contains('is-open')){
                            header.el.classList.remove('is-pinned');
                            header.el.classList.add('is-unpinned');
                        }
                    }
                    window.oldScroll = window.scrollY;

                    header.setPanelHeight();
                };
                let raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || window.msRequestAnimationFrame || window.oRequestAnimationFrame;
                let body = document.querySelector('html');
                let lastScrollTop = body.scrollTop;
                function loop() {
                    let scrollTop = body.scrollTop;
                    if (lastScrollTop === scrollTop) {
                        raf(loop);
                        return;
                    } else {
                        lastScrollTop = scrollTop;
                        // fire scroll function if scrolls vertically
                        scrollHandler();
                        raf(loop);
                    }
                }
                if (raf) 
                    loop();
            }


            // INIT STATE
            if (utils.getObjSize(header.navPanelNavigation) > 0) 
                header.navPanelNavigation.root.el.classList.add('active');
            else
                header.el.classList.add('no-items');
            
            let initWrapper = function(){
                if (header.stick != false)
                    document.documentElement.style.scrollPaddingBlockStart = window.getComputedStyle(header.el).height;
                if (header.watchnav) 
                    header.navChecker();
                header.setPanelHeight();
                header.logo.removeEventListener('load',initWrapper);
                header.el.classList.add('active');
            }
            if (header.logo && !header.logo.complete)
                header.logo.addEventListener('load', initWrapper);
            else
                initWrapper();


            // DEBUG
            // header.el.classList.add('is-reduce');
            // header.navToggler.trigger('click');
            // window.header = header;
            
            header.log('onCreate end','',true)
        }

        onResize(){
            let header = this;
            header.log('onResize');
            header.navInlineSubmenuChecker();
        }

        /**
         * check the nav size and if it need to switch between reduced and not-reduced states
         */
        navChecker(){
            this.log('navChecker');
            let header = this;
            let isOffset = false;
            header.el.classList.add('checking');

            if (header.el.classList.contains('is-reduce')) {
                if (header.search) header.nav.append(header.search);
                if (header.lang)   header.nav.append(header.lang);
            }
            
            isOffset = header.nav.getBoundingClientRect().right > header.el.getBoundingClientRect().right;
            // console.log(header.el.getBoundingClientRect().right);
            // console.log(header.nav.getBoundingClientRect().right);
            
            if (header.el.classList.contains('is-reduce')) {
                if (header.search) header.navPanelNavigation.root.el.querySelector('.panel__actions').append(header.search)
                if (header.lang)   header.navPanelNavigation.root.el.querySelector('.panel__actions').append(header.lang)
            }
            
            header.el.classList.remove('checking');
            // console.log(isOffset);
            if (isOffset) {
                header.navSwitcher(isOffset);
            } else{
                if(!header.navPanel.classList.contains('active')){
                    header.navSwitcher(isOffset);
                }
            }
        }

        navInlineSubmenuChecker(){
            this.log('navInlineSubmenuChecker');
            let header = this;
            let headerOffsetRight = header.wrapper.getBoundingClientRect().right;
            header.navInline.querySelectorAll('li ul').forEach((submenu)=>{
                submenu.classList.remove('offset-right');
                if (submenu.getBoundingClientRect().right > headerOffsetRight)
                    submenu.classList.add('offset-right');
            })
        }

        setPanelHeight(){
            let header = this;                    
            this.log('setPanelHeight');
            header.el.style.setProperty('--header-navpanel-pos-top', parseInt(header.navPanel.getBoundingClientRect().top) + 'px');
        }

        /**
         * switch the header between reduced and not-reduced states
         * @param  {Boolean} reduce 
         */
        navSwitcher(reduce = false){
            let header = this;
            if (reduce) {
                header.el.classList.add('is-reduce');
                if (header.search) header.navPanelNavigation.root.el.querySelector('.panel__actions').append(header.search)
                if (header.lang)   header.navPanelNavigation.root.el.querySelector('.panel__actions').append(header.lang)
            } else {
                header.el.classList.remove('is-reduce');
                if (header.search) header.nav.append(header.search);
                if (header.lang)   header.nav.append(header.lang);
            }
        };

        constructNavPanel(){
            let header = this;
            header.navPanelNavigation = {};
            header.navInline.querySelectorAll('ul').forEach((menu,index)=>{
                // define menu's id from it's parent's label
                // console.log('-----------------');
                let ID = 'root';
                if(menu.parentElement.nodeName == 'LI'){
                    // console.log(menu);
                    // console.log(menu.parentElement.querySelector('*:not(ul)').innerHTML);
                    ID = utils.normalize(menu.parentElement.querySelector('*:not(ul)').innerHTML);
                }
                // check duplicate IDs
                if (typeof header.navPanelNavigation[ID] != 'undefined')
                    ID = ID+'-'+index;
                // console.log(ID);

                // clone the corresponding html and setup panel items
                header.navPanelNavigation[ID] = {el : menu.cloneNode(true)};
                header.navPanelNavigation[ID].el.classList.add('panel__item')
                header.navPanelNavigation[ID].el.setAttribute('data-panel',ID);

                // search for li that have sub ul
                header.navPanelNavigation[ID].el.querySelectorAll('li').forEach((item,index)=>{
                    // console.log("------- searching into "+item.querySelector('*:not(ul)').innerHTML);
                    if(item.querySelectorAll('ul').length){
                        // console.log('----------------- '+item.querySelector('*:not(ul)').innerHTML + ' has submenu');
                        item.append(utils.htmlToNode('<div class="panel__toggler chevron"></div>'));
                    }
                });
                // remove useless html
                header.navPanelNavigation[ID].el.querySelectorAll('ul').forEach((el)=>{
                    el.remove()
                })
                header.navPanelNavigation[ID].el.append(utils.htmlToNode('<div class="panel__actions"></div>'));

                // set parent toggler
                if(ID != 'root'){
                    header.navPanelNavigation[ID].el.setAttribute('data-panel',ID);
                    let label = Header.label_navPanelBackButton;
                    if(menu.closest('li').closest('ul').closest('li'))
                        header.navPanelNavigation[ID].el.setAttribute('data-parent',utils.normalize(menu.closest('li').closest('ul').closest('li').querySelector('*:not(ul)').innerHTML));
                    else
                        header.navPanelNavigation[ID].el.setAttribute('data-parent','root');
                    header.navPanelNavigation[ID].el.prepend(utils.htmlToNode('<div class="panel__title"><div class="chevron left"></div><span>'+menu.parentElement.querySelector('*:not(ul)').innerHTML+'</span></div>'));
                    header.navPanelNavigation[ID].el.querySelector('.panel__actions').append(utils.htmlToNode('<div class="back"><div class="chevron left"></div><span>'+label+'</span></div>'));
                } else {
                    header.navPanelNavigation[ID].el.setAttribute('data-panel','root');
                }
                header.navPanel.append(header.navPanelNavigation[ID].el);
            });
        }
    }
    return Header;
}