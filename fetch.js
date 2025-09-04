const HOST = 'https://dexterautobot.onrender.com';

(async function (a) {
    
    document.head.insertAdjacentHTML('beforeend', `
        <style>
            .swal2-modal :is(h2, p) {
                color: initial;
                margin: 0;
                line-height: 1.25;
            }
            .swal2-modal p+p {
                margin-top: 1rem;
            }
            #consulate_date_time, #asc_date_time {
                display: block !important;
            }
            .swal2-select {
                width: auto !important;
            }
            .swal2-timer-progress-bar {
                background: rgba(255, 0, 0, 0.6) !important;
            }
            .swal2-toast.swal2-show {
                background: rgba(0,0,0,0.75) !important;
            }
        </style>
    `);
    
    let b = null, c = 0xc8;
    const d = ['already-applied-but-can-be-reset', 'consent'];
    let g = null, h = null, i = null, j = null, k = null, l = 43.653524, 
        m = -79.383907, n = 0x5, o = null, p = false, $version = '1.0.0', $isProUser = false;

    function log(...args) {
        console.log('[DexterExtension]', ...args);
    }

    function e() {
        const M = window.location.href;
        return d.some(N => M.includes(N));
    }

    async function f() {
        const M = 0x2710, N = 0xfa;
        let O = 0x0;
        while (O < M) {
            const P = document.querySelector('input[data-test-id="input-test-id-emailId"]');
            if (P && P.value) return P;
            await new Promise(Q => setTimeout(Q, N)), O += N;
        }
        await showLoginRequired();
        location.href = location.href.replace('https://hiring.amazon.ca/#/');
        return null;
    }

    async function y() {
        [g, h, j, k, l, m, n, o, p, $version, $isProUser, i] = await Promise.all([
            chrome.storage.local.get('__un').then(M => M.__un || null),
            chrome.storage.local.get('__pw').then(M => M.__pw || null),
            chrome.storage.local.get('candidateID').then(M => M.candidateID || null),
            chrome.storage.local.get('selectedCity').then(M => M.selectedCity || 'Toronto'),
            chrome.storage.local.get('lat').then(M => M.lat || 43.653524),
            chrome.storage.local.get('lng').then(M => M.lng || -79.383907),
            chrome.storage.local.get('distance').then(M => M.distance || 0x5),
            chrome.storage.local.get('jobType').then(M => M.jobType || 'Any'),
            chrome.storage.local.get('__ap').then(M => typeof M.__ap !== 'undefined' ? M.__ap : false),
            chrome.storage.local.get('$version').then(M => M.$version || '1.0.0'),
            chrome.storage.local.get('__isProUser').then(M => M.__isProUser || false),
            chrome.storage.local.get('__country').then(M => M.__country || null)
        ]);
    }

    async function verifyProUser() {
    if (!g) {
        log('[ProCheck] No email available');
        return false;
    }
    showVerifyingPro();

    try {
        log('[ProCheck] Trying primary verification...');
        const primaryResponse = await fetch(`${HOST}/verify-pro-user?email=${encodeURIComponent(g)}&_=${Date.now()}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
        if (primaryResponse.ok) {
            const data = await primaryResponse.json();
            if (data.isProUser || data.__isProUser) {
                $isProUser = true;
                await chrome.storage.local.set({ 
                    '__isProUser': true,
                    '__proCache': {
                        email: g,
                        timestamp: Date.now()
                    }
                });
                log('[ProCheck] Primary verification success');
                Swal.close();
                return true;
            }
        }
    } catch (error) {
        log('[ProCheck] Primary failed:', error.message);
    }

    try {
        log('[ProCheck] Trying backup verification...');
        const backupResponse = await fetch(`https://dexterautobot-backup.onrender.com/verify-pro-user?email=${encodeURIComponent(g)}&_=${Date.now()}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });
        if (backupResponse.ok) {
            const data = await backupResponse.json();
            if (data.isProUser) {
                log('[ProCheck] Backup verification success');
                $isProUser = true;
                await chrome.storage.local.set({ 
                    '__isProUser': true,
                    '__proCache': {
                        email: g,
                        timestamp: Date.now()
                    }
                });
                Swal.close();
                return true;
            }
        }
    } catch (error) {
        log('[ProCheck] Backup failed:', error.message);
    }

    const cache = await chrome.storage.local.get(['__proCache']);
    if (cache.__proCache && cache.__proCache.email === g) {
        const cacheAge = Date.now() - cache.__proCache.timestamp;
        if (cacheAge < 24 * 60 * 60 * 1000) {
            log('[ProCheck] Using cached verification');
            $isProUser = true;
            Swal.close();
            return true;
        }
    }

    const bypass = await chrome.storage.local.get(['__emergencyBypass']);
    if (bypass.__emergencyBypass === true) {
        log('[ProCheck] Using emergency bypass');
        Swal.close(); 
        await Swal.fire({
            title: 'Warning',
            html: 'Running in emergency bypass mode',
            icon: 'warning',
            background: '#181818',
            color: '#f9fafb',
            timer: 3000
        });
        return true;
    }

    log('[ProCheck] All verification methods failed');
await chrome.storage.local.set({ '__isProUser': false });
Swal.close();
if (!g) {
  log('[ProCheck] No email for Stripe checkout, prompting...');
  g = await promptEmail();
  await chrome.storage.local.set({ '__un': g });
}
await showProRequired(g);
return false;
}

    async function forcePromptForLogin() {
        
        log('Prompting user for email...');
    const email = await promptEmail();
    await chrome.storage.local.set({ '__un': email });
    g = email;

        await chrome.storage.local.set({ '__un': email });
        g = email;

       log('Prompting user for PIN...');
    const pin = await promptPIN();
    await chrome.storage.local.set({ '__pw': pin });
    h = pin;

        await chrome.storage.local.set({ '__pw': pin });
        h = pin;

        setTimeout(() => {
            const emailInput = document.querySelector('input[data-test-id="input-test-id-login"]');
            if (emailInput) {
                emailInput.value = email;
                emailInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
            const continueBtn = Array.from(document.querySelectorAll('div[data-test-component="StencilReactRow"]'))
                .find(d => d.textContent.trim() === 'Continue');
            if (continueBtn) continueBtn.click();

            setTimeout(() => {
                const pinInput = document.querySelector('input[data-test-id="input-test-id-pin"]');
                if (pinInput) {
                    pinInput.value = pin;
                    pinInput.dispatchEvent(new Event('input', { bubbles: true }));
                }
                const submitBtn = document.querySelector('button[data-test-id="button-continue"]');
                if (submitBtn) submitBtn.click();
            }, 700);
        }, 700);
    }

    async function A() {
        const M = window.location.href;
        const O = M.includes('#/login');
        const P = M.includes('jobSearch');
        
        if (O) {
            const T = document.querySelector('button[data-test-component="StencilReactButton"][data-test-id="consentBtn"] div[data-test-component="StencilReactRow"].hvh-careers-emotion-n1m10m');
            if (T) T.click();
            
            if (!i) {
                const X = document.querySelector('div[data-test-component="StencilReactRow"].css-hxw9t3 button[data-test-component="StencilReactButton"][type="button"].e4s17lp0.css-1ipr55l div[data-test-component="StencilReactRow"].css-n1m10m');
                if (X) X.click();
                
                i = 'Canada';
await chrome.storage.local.set({ '__country': 'Canada' });
            }
            
            if (!g) {
                g = await promptEmail();
chrome.storage.local.set({ '__un': g });
            }
            
            if (!h) {
                h = await promptPIN();
chrome.storage.local.set({ '__pw': h });
            }
            
            const V = document.querySelector('input[data-test-id="input-test-id-login"]');
            if (V) {
                V.value = g;
                V.dispatchEvent(new Event('input', { bubbles: true }));
                const a1 = document.querySelectorAll('div[data-test-component="StencilReactRow"]');
                a1.forEach(a2 => {
                    if (a2.textContent.trim() === 'Continue') a2.click();
                });
            }
            
            await new Promise(a2 => setTimeout(a2, 1000));
            
            const W = document.querySelector('input[data-test-id="input-test-id-pin"]');
            if (W) {
                W.value = h;
                W.dispatchEvent(new Event('input', { bubbles: true }));
                const a2 = document.querySelector('button[data-test-id="button-continue"]');
                if (a2) a2.click();
            }
        }
        
        if (P) {
            const isPro = await verifyProUser();
            if (!isPro) return;
            
            C();
            if (p) {
                J();
                return;
            }
        }
    }

    async function B() {
        try {
            if (!D()) return;
            if (typeof p === 'undefined' || !p) return;
            
            showSearchingToast();
            
            const M = o !== 'Any' ? [{ key: 'jobType', val: [o] }] : [];
            const N = new Date().toISOString().split('T')[0];
            const O = {
                operationName: 'searchJobCardsByLocation',
                variables: {
                    searchJobRequest: {
                        locale: 'en-CA',
                        country: 'Canada',
                        keyWords: '',
                        equalFilters: [],
                        containFilters: [{ key: 'isPrivateSchedule', val: ['false'] }, ...M],
                        rangeFilters: [{ key: 'hoursPerWeek', range: { minimum: 0, maximum: 80 } }],
                        orFilters: [],
                        dateFilters: [{ key: 'firstDayOnSite', range: { startDate: N } }],
                        sorters: [],
                        pageSize: 100,
                        geoQueryClause: { lat: l, lng: m, unit: 'km', distance: parseInt(n) || 5 },
                        consolidateSchedule: true
                    }
                },
                query: `query searchJobCardsByLocation($searchJobRequest: SearchJobRequest!) {
                    searchJobCardsByLocation(searchJobRequest: $searchJobRequest) {
                        nextToken
                        jobCards {
                            jobId
                            jobTitle
                            city
                            distance
                        }
                    }
                }`
            };
            
            const P = await fetch('https://e5mquma77feepi2bdn4d6h3mpu.appsync-api.us-east-1.amazonaws.com/graphql', {
                method: 'POST',
                headers: {
                    'accept': '*/*',
                    'accept-language': 'en-CA,en;q=0.7',
                    'authorization': 'Bearer <TOKEN>',
                    'content-type': 'application/json',
                    'country': 'Canada',
                    'iscanary': 'false',
                    'priority': 'u=1, i',
                    'sec-ch-ua': '"Brave";v="129", "Not=A?Brand";v="8", "Chromium";v="129"',
                    'sec-ch-ua-mobile': '?0',
                    'sec-ch-ua-platform': '"macOS"',
                    'sec-fetch-dest': 'empty',
                    'sec-fetch-mode': 'cors',
                    'sec-fetch-site': 'cross-site',
                    'sec-gpc': '1'
                },
                body: JSON.stringify(O)
            });
            
            const Q = await P.json();
            const R = Q.data?.searchJobCardsByLocation?.jobCards;
            
            if (R && R.length > 0) {
                showShiftFoundToast();
                K();
                E(R);
            }
        } catch (S) {
            console.error('Error serching job:', S);
        }
    }

    async function C() {
        if (!j) {
            window.location.href = 'https://hiring.amazon.ca/app#/contactInformation';
            await f();
            const M = document.querySelector('input[data-test-id="input-test-id-emailId"]');
            if (M && M.value) {
                const N = M.value;
                chrome.storage.local.set({ 'candidateID': N }, function () {
                    window.location.href = 'https://hiring.amazon.ca/app#/jobSearch';
                });
            }
        }
    }

    function D() {
        return window.location.href.includes('https://hiring.amazon.ca/app#/jobSearch');
    }

    async function E(jobCards) {
    const cityTags = (await chrome.storage.local.get(['cityTags'])).cityTags || [];
    if (cityTags.length === 0) return;

    const cityFilters = cityTags.map(tag => tag.toLowerCase().replace(/[^a-zA-Z]/g, ''));
    let foundJob = null;

    for (const job of jobCards) {
        if (job.city) {
            const cityStr = job.city.toLowerCase().replace(/[^a-zA-Z]/g, '');
            if (cityFilters.some(filter => cityStr.includes(filter) || filter.includes(cityStr))) {
                chrome.runtime.sendMessage({ action: 'playSound' });
                foundJob = job;
                break;
            }
        }
    }

    if (foundJob) {
        const detailUrl = `https://hiring.amazon.ca/app#/jobDetail?jobId=${foundJob.jobId}&locale=en-CA`;
        window.location.href = detailUrl;
        setTimeout(F, 1000);
    } else if (!b) {
        b = setInterval(() => p ? B() : (clearInterval(b), b = null), c);
    }
}

function F() {
    const dropdown = Array.from(document.querySelectorAll('.jobDetailScheduleDropdown'))
        .find(d => d.textContent.trim().toLowerCase().includes('select one'));
    if (dropdown) dropdown.click();
    setTimeout(G, 1000);
}

let shiftSelected = false;
let applyClicked = false;

function safeClick(el, attrName) {
    if (!el || el.hasAttribute(attrName)) return false;
    el.setAttribute(attrName, "true");
    el.scrollIntoView({ block: "center", behavior: "auto" });
    el.click();
    return true;
}

function G() {
    if (shiftSelected) return;
    const observer = new MutationObserver((mutations, obs) => {
        if (shiftSelected) {
            obs.disconnect();
            return;
        }
        const shiftCards = Array.from(document.querySelectorAll('.scheduleCardLabelText')).filter(card => !card.hasAttribute("_autoClicked"));
        if (shiftCards.length > 0) {
            const randomIndex = Math.floor(Math.random() * shiftCards.length);
            const card = shiftCards[randomIndex];
            if (safeClick(card, "_autoClicked")) {
                shiftSelected = true;
                obs.disconnect();
                clearInterval(interval);
                H();
            }
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const interval = setInterval(() => {
        if (shiftSelected) {
            observer.disconnect();
            clearInterval(interval);
            return;
        }
        const shiftCards = Array.from(document.querySelectorAll('.scheduleCardLabelText')).filter(card => !card.hasAttribute("_autoClicked"));
        if (shiftCards.length > 0) {
            const randomIndex = Math.floor(Math.random() * shiftCards.length);
            const card = shiftCards[randomIndex];
            if (safeClick(card, "_autoClicked")) {
                shiftSelected = true;
                observer.disconnect();
                clearInterval(interval);
                H();
            }
        }
    }, 30);
}

function H() {
    if (applyClicked) return;
    const observer = new MutationObserver((mutations, obs) => {
        if (applyClicked) {
            obs.disconnect();
            return;
        }
        const btn = document.querySelector('button[data-test-id="jobDetailApplyButtonDesktop"]:not([_autoClicked])');
        if (btn && safeClick(btn, "_autoClicked")) {
            applyClicked = true;
            obs.disconnect();
            clearInterval(interval);
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const interval = setInterval(() => {
        if (applyClicked) {
            observer.disconnect();
            clearInterval(interval);
            return;
        }
        const btn = document.querySelector('button[data-test-id="jobDetailApplyButtonDesktop"]:not([_autoClicked])');
        if (btn && safeClick(btn, "_autoClicked")) {
            applyClicked = true;
            observer.disconnect();
            clearInterval(interval);
        }
    }, 30);
}

window.addEventListener('hashchange', () => {
    shiftSelected = false;
    applyClicked = false;
});

    async function J() {
        if (!b) {
            if (!g) {
                window.location.href = 'https://auth.hiring.amazon.com/#/login';
                return;
            }
            
            const isPro = await verifyProUser();
            if (!isPro) return;
            
            window.location.href = 'https://hiring.amazon.ca/app#/contactInformation';
            await f();
            
            let M = null;
            const N = document.querySelector('input[data-test-id="input-test-id-emailId"]');
            if (N && N.value) {
                M = N.value;
                window.location.href = 'https://hiring.amazon.ca/app#/jobSearch';
            }
            
            if (p && !b) {
                b = setInterval(() => p ? B() : (clearInterval(b), b = null), c);
            }
        }
    }

    function K() {
        if (b) {
            clearInterval(b);
            b = null;
        }
    }

    chrome.runtime.onMessage.addListener(function (M, N, O) {
    if (M.action == 'activate') {
        p = M.status;
        if (p) {
            (async () => {
                const creds = await chrome.storage.local.get(['__country', '__un', '__pw']);
                function isMissing(val) {
                    return (typeof val === "undefined" || val === null || (typeof val === "string" && val.trim() === ""));
                }
                if (isMissing(creds.__country) || isMissing(creds.__un) || isMissing(creds.__pw)) {
                    await forcePromptForLogin();
                    await y();
                } else {
                }
                verifyProUser().then(isPro => {
                    if (isPro) A();
                });
            })();
        }
    }
    else if (M.action == 'emergency_bypass') {
        chrome.storage.local.set({ '__emergencyBypass': true });
        O(true);
    }
    else {
        O(true);
    }
});

    const L = chrome.runtime.connect({ name: 'amazon-shifts-extension' });
    L.onMessage.addListener(async function (M) {
        if (M.action == 'fetch_info') {
            log('[fetch.js] fetch_info message received:', M.data);
            g = M.data.$username;
            h = M.data.$password;
            chrome.storage.local.set({ '__un': g, '__pw': h });
            j = M.data.$candidateID;
            k = M.data.$selectedCity;
            l = M.data.$lat;
            m = M.data.$lng;
            n = M.data.$distance;
            o = M.data.$jobType;
            p = M.data.$active;
            $version = M.data.$version;
            chrome.storage.local.set({ '__ap': p });

            if (p) {
                const isPro = await verifyProUser();
                if (!isPro) return;
                
                if (window.location.href.includes('#/jobSearch')) {
                    B();
                } else {
                    A();
                }
            }
        }
    });
    
    L.postMessage({ action: 'fetch_info' });
    
    if (e()) return;
    await y();
    if (p) {
        const isPro = await verifyProUser();
        if (isPro) A();
    }
}(location.pathname));