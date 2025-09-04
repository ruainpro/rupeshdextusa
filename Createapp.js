(function () {
    "use strict";

    function isButton(btn, label) {
        const row = btn.querySelector('div[data-test-component="StencilReactRow"]');
        return row && row.textContent.replace(/\s+/g, ' ').trim().toLowerCase() === label
            && btn.offsetParent !== null && !btn.disabled;
    }

    function clickButton(btn) {
        btn.scrollIntoView({ block: "center", behavior: "auto" });
        btn.click();
    }

    function tryClickCreateDirect() {
        const btn = Array.from(document.querySelectorAll('button[data-test-component="StencilReactButton"]'))
            .find(btn => isButton(btn, "create application"));
        if (btn && !btn._autoClicked) {
            btn._autoClicked = true;
            clickButton(btn);
            return true;
        }
        return false;
    }

    function runCreateApplicationWatcher() {
        let created = false;
        function clickCreateNow() {
            if (created) return;
            const btn = Array.from(document.querySelectorAll('button[data-test-component="StencilReactButton"]'))
                .find(btn => isButton(btn, "create application"));
            if (btn && !btn._autoClicked) {
                btn._autoClicked = true;
                created = true;
                clickButton(btn);
            }
        }
        let poller = setInterval(() => {
            if (created) { clearInterval(poller); return; }
            clickCreateNow();
        }, 10);
        const mo = new MutationObserver(clickCreateNow);
        mo.observe(document.body, {childList: true, subtree: true});
        window.addEventListener('beforeunload', () => {
            mo.disconnect();
            clearInterval(poller);
        });
    }

    function clickNextAndCreate() {
        function tryClickNext() {
            if (!document.hasFocus()) return;
            const btn = Array.from(document.querySelectorAll('button[data-test-component="StencilReactButton"]'))
                .find(btn => isButton(btn, "next"));
            if (btn) {
                clickButton(btn);
                setTimeout(runCreateApplicationWatcher, 0);
            } else {
                setTimeout(tryClickNext, 10);
            }
        }
        tryClickNext();
    }

    function main() {
        if (tryClickCreateDirect()) return;
        if (!document.hasFocus()) return;
        const nextBtn = Array.from(document.querySelectorAll('button[data-test-component="StencilReactButton"]'))
            .find(btn => isButton(btn, "next"));
        if (nextBtn) {
            clickNextAndCreate();
        }
    }
    function watchUrlAndDomChanges() {
        let oldHref = location.href;
        const pushState = history.pushState;
        const replaceState = history.replaceState;
        function urlChanged() {
            setTimeout(() => {
                if (oldHref !== location.href) {
                    oldHref = location.href;
                    main();
                }
            }, 30);
        }
        history.pushState = function () {
            pushState.apply(history, arguments);
            urlChanged();
        };
        history.replaceState = function () {
            replaceState.apply(history, arguments);
            urlChanged();
        };
        window.addEventListener('popstate', urlChanged);
        window.addEventListener('focus', main);
        const observer = new MutationObserver(main);
        observer.observe(document.body, { childList: true, subtree: true });
        main();
    }

    watchUrlAndDomChanges();
})();