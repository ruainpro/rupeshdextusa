const ALERT_TONE_URL = 'https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg';
let alertAudio;
function preloadAlertAudio() {
    alertAudio = new Audio(ALERT_TONE_URL);
    alertAudio.preload = 'auto';
    alertAudio.load();
}
preloadAlertAudio();

function primeAlertAudio() {
    if (!alertAudio) return;
    alertAudio.volume = 0;
    alertAudio.play()
        .then(() => {
            alertAudio.pause();
            alertAudio.currentTime = 0;
            alertAudio.volume = 1;
        })
        .catch(() => {});
}
document.addEventListener('click', primeAlertAudio, { once: true });

document.addEventListener('DOMContentLoaded', async function () {
    const a = await new Promise(w => chrome.management.getSelf(x => w(x.version)));
    document.getElementById('version').innerText = '( v' + a + ')';
    const cityCoords = {
        'Acheson': {
                'lat': 53.548701,
                'lng': -113.76261
            },
            'Ajax': {
                'lat': 43.850814,
                'lng': -79.020296
            },
            'Balzac': {
                'lat': 51.212985,
                'lng': -114.007862
            },
            'Bolton': {
                'lat': 43.875473,
                'lng': -79.734437
            },
            'Brampton': {
                'lat': 43.685271,
                'lng': -79.759924
            },
            'Calgary': {
                'lat': 51.045113,
                'lng': -114.057141
            },
            'Cambridge': {
                'lat': 43.361621,
                'lng': -80.314429
            },
            'Concord': {
                'lat': 43.80011,
                'lng': -79.48291
            },
            'Dartmouth': {
                'lat': 44.67134,
                'lng': -63.57719
            },
            'Edmonton': {
                'lat': 53.54545,
                'lng': -113.49014
            },
            'Etobicoke': {
                'lat': 43.65421,
                'lng': -79.56711
            },
            'Hamilton': {
                'lat': 43.25549,
                'lng': -79.873376
            },
            'Mississauga': {
                'lat': 43.58882,
                'lng': -79.644378
            },
            'Nisku': {
                'lat': 53.337845,
                'lng': -113.531304
            },
            'Ottawa': {
                'lat': 45.425226,
                'lng': -75.699963
            },
            'Rocky\x20View': {
                'lat': 51.18341,
                'lng': -113.93527
            },
            'Scarborough': {
                'lat': 43.773077,
                'lng': -79.257774
            },
            'Sidney': {
                'lat': 48.650629,
                'lng': -123.398604
            },
            'ST.\x20Thomas': {
                'lat': 42.777414,
                'lng': -81.182973
            },
            'Stoney\x20Creek': {
                'lat': 43.21681,
                'lng': -79.76633
            },
            'Toronto': {
                'lat': 43.653524,
                'lng': -79.383907
            },
            'Vancouver': {
                'lat': 49.261636,
                'lng': -123.11335
            },
            'Vaughan': {
                'lat': 43.849270138,
                'lng': -79.535136594
            },
            'Whitby': {
                'lat': 43.897858,
                'lng': -78.943434
            },
            'Windsor': {
                'lat': 42.317438,
                'lng': -83.035225
            }
    };
    const defaultCities = [
            'Cambridge',
            'London',
            'St. Thomas'
        ]

    const d = await chrome.storage.local.get([
        'selectedCity', 'distance', 'jobType', '__ap', 'cityTags'
    ]);
    const selectedCity = d.selectedCity || 'Toronto';
    const distance = d.distance || '5';
    const jobType = d.jobType || 'Any';
    const isActive = d.__ap || false;
    const cityTags = d.cityTags || [];

    await chrome.storage.local.get().then(w => {
        const x = document.getElementById('activate');
        x ? x.checked = w.__ap : console.error('Element with ID "activate" not found.');
    });

    if (cityTags.length === 0) {
        chrome.storage.local.set({ 'cityTags': defaultCities }, function () {
            console.log('Default cities added to local storage:', defaultCities);
        });
    } else {
        console.log('Stored city tags already exist:', cityTags);
    }

    console.log('Stored data on load:', d);
    console.log('Stored city tags:', cityTags);
    const cityElem = document.getElementById('city');
    const distanceElem = document.getElementById('distance');
    const jobTypeElem = document.getElementById('work_hours');
    const activateElem = document.getElementById('activate');
    if (cityElem) cityElem.value = selectedCity;
    if (distanceElem) distanceElem.value = distance;
    if (jobTypeElem) jobTypeElem.value = jobType;
    if (activateElem) activateElem.checked = isActive;
    const { lat, lng } = cityCoords[selectedCity];
    chrome.storage.local.set({ 'lat': lat, 'lng': lng });
    cityElem && cityElem.addEventListener('change', function () {
        const w = this.value;
        const { lat: x, lng: y } = cityCoords[w];
        chrome.storage.local.set({ 'selectedCity': w, 'lat': x, 'lng': y });
        console.log('Stored city:', w, 'Lat:', x, 'Lng:', y);
    });
    distanceElem && distanceElem.addEventListener('change', function () {
        const w = this.value;
        chrome.storage.local.set({ 'distance': w });
        console.log('Stored distance:', w);
    });
    jobTypeElem && jobTypeElem.addEventListener('change', function () {
        const w = this.value;
        chrome.storage.local.set({ 'jobType': w });
        console.log('Stored job type:', w);
    });
    activateElem && activateElem.addEventListener('change', async function () {
        chrome.storage.local.set({ '__ap': this.checked });
        let [w] = await chrome.tabs.query({ 'active': true, 'lastFocusedWindow': true });
        chrome.tabs.sendMessage(w.id, { 'action': 'activate', 'status': this.checked });
    });

    document.getElementById('start_over_form')?.addEventListener('submit', async function (w) {
        w.preventDefault();
        let x = document.getElementById('reset_info');
        x.setAttribute('disabled', 'disabled');
        await new Promise(y => setTimeout(y, 500));
        await chrome.storage.local.clear();
        await chrome.storage.local.set({
            '__ap': true,
            '__cr': 0,
            'selectedCity': 'Toronto',
            'lat': 43.653524,
            'lng': -79.383907,
            'distance': '5',
            'jobType': 'Any'
        });
        chrome.runtime.sendMessage({ 'action': 'logout' });
        x.classList.toggle('btn-success');
        x.innerText = 'Success';
        await new Promise(y => setTimeout(y, 1000));
        x.classList.toggle('btn-success');
        x.removeAttribute('disabled');
        x.innerText = 'Reset';
    });

    document.getElementById('contact_us')?.addEventListener('click', function () {
        chrome.tabs.create({ url: 'https://dexterautobot.my.canva.site/' });
    });
    function addTag(w, fromStorage = false) {
        const tagBox = document.getElementById('tag-input-box');
        const tagDiv = document.createElement('div');
        tagDiv.classList.add('tag');
        tagDiv.innerHTML = w + ' <span class="remove-tag">x</span>';
        tagBox.insertBefore(tagDiv, document.getElementById('city-input'));
        document.getElementById('clear-all').style.display = 'inline';
        tagDiv.querySelector('.remove-tag').addEventListener('click', function () {
            removeTag(this);
        });
        console.log('Tag added:', w);
        console.log('Current tags in DOM:', document.querySelectorAll('.tag').length);
        if (!fromStorage) saveTag(w);
    }
    function removeTag(spanElem) {
        const tagDiv = spanElem.parentElement;
        const tagText = tagDiv.textContent.trim().slice(0, -1);
        tagDiv.remove();
        deleteTag(tagText);
        console.log('Tag removed from UI:', tagText);
        if (!document.querySelector('.tag')) {
            document.getElementById('clear-all').style.display = 'none';
        }
    }
    function clearAllTags() {
        document.querySelectorAll('.tag').forEach(tag => tag.remove());
        deleteAllTags();
        document.getElementById('clear-all').style.display = 'none';
        console.log('All tags cleared.');
    }
    function saveTag(tag) {
        chrome.storage.local.get('cityTags', function (x) {
            let tags = x.cityTags || [];
            tags.push(tag);
            chrome.storage.local.set({ 'cityTags': tags }, function () {
                console.log('Tag saved to local storage:', tag);
                console.log('Current tags in storage:', tags);
            });
        });
    }
    function deleteTag(tag) {
        chrome.storage.local.get('cityTags', function (x) {
            let tags = x.cityTags || [];
            console.log('Before removal, stored city tags:', tags);
            tags = tags.filter(z => z.trim().toLowerCase() !== tag.trim().toLowerCase());
            chrome.storage.local.set({ 'cityTags': tags }, function () {
                console.log('After removal, stored city tags:', tags);
                chrome.storage.local.get('cityTags', function (z) {
                    console.log('Final check of stored tags:', z.cityTags);
                });
            });
        });
    }
    function deleteAllTags() {
        chrome.storage.local.remove('cityTags', function () {
            console.log('All tags cleared from local storage.');
        });
    }
    function loadTagsFromStorage() {
        const tagBox = document.getElementById('tag-input-box');
        tagBox.querySelectorAll('.tag').forEach(tag => tag.remove());
        chrome.storage.local.get('cityTags', function (x) {
            const tags = x.cityTags || [];
            console.log('Loading tags from storage:', tags);
            tags.forEach(z => addTag(z, true));
        });
    }
    document.getElementById('clear-all')?.addEventListener('click', clearAllTags);
    document.getElementById('city-input')?.addEventListener('keyup', function (w) {
        if (w.key === 'Enter' && this.value.trim() !== '') {
            addTag(this.value.trim());
            this.value = '';
        }
    });
    chrome.runtime.onMessage.addListener((w, x, y) => {
        if (w.action === 'playSound') {
            console.log('Attempting to play sound...');
            if (alertAudio) {
                let sound = alertAudio.cloneNode(true);
                sound.play()
                    .then(() => {
                        console.log('Sound played successfully.');
                    })
                    .catch(A => {
                        console.error('Failed to play sound:', A);
                        const btn = document.createElement('button');
                        btn.style.display = 'none';
                        document.body.appendChild(btn);
                        btn.addEventListener('click', () => {
                            sound.play();
                        });
                        console.log('Triggering hidden button click.');
                        btn.click();
                        document.body.removeChild(btn);
                    });
            }
        }
    });
    loadTagsFromStorage();
});