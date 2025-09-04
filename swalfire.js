(function injectFontAwesome(){
  if (!document.querySelector('link[href*="font-awesome"][href*="all.min.css"]')) {
    var fa = document.createElement('link');
    fa.rel = 'stylesheet';
    fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
    fa.crossOrigin = 'anonymous';
    document.head.appendChild(fa);
  }
})();

async function promptEmail() {
  return await Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    title: 'Sign In',
    input: 'email',
    inputLabel: 'Email',
    inputPlaceholder: 'your@email.com',
    icon: 'info',
    iconHtml: '<i class="fa-solid fa-user" style="color:#4f8cff"></i>',
    confirmButtonText: 'Next',
    background: '#f5faff',
    color: '#1e2332',
    inputAttributes: { autocapitalize: "off", autocomplete: "email" },
    showCloseButton: false
  }).then(res => res.value);
}

async function promptPIN() {
  return await Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    title: 'PIN Code',
    input: 'password',
    inputLabel: '6-digit PIN',
    inputPlaceholder: '••••••',
    inputAttributes: { maxlength: 6, pattern: '\\d*', inputmode: 'numeric', autocapitalize: "off", autocomplete: "off" },
    icon: 'info',
    iconHtml: "<i class='fas fa-fingerprint' style='color:#22d3ee'></i>",
    confirmButtonText: 'Verify',
    background: '#f3f6fd',
    color: '#1e2332',
    showCloseButton: false
  }).then(res => res.value);
}

function showVerifyingPro() {
  Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    title: 'Checking Pro Access',
    html: '<span style="font-size:1.08em;">Verifying your access…</span>',
    icon: 'info',
    iconHtml: "<i class='fas fa-user-alt' style='color:#4f8cff'></i>",
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    background: '#eaf6ff',
    color: '#1e2332',
    didOpen: () => Swal.showLoading()
  });
}

async function showLoginRequired() {
  await Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    title: 'Login Required',
    html: 'Please sign in to continue.',
    icon: 'warning',
    iconHtml: '<i class="fa-solid fa-badge-dollar" style="color:#e6a100"></i>',
    confirmButtonText: 'OK',
    background: '#fffbe6',
    color: '#9a6700',
    showCloseButton: false
  });
}

async function showProRequired(userEmail) {
  console.log('[DexterExtension] showProRequired called. userEmail:', userEmail);

  const result = await Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    icon: 'error',
    iconHtml: "<i class='fas fa-exclamation-triangle' style='color:#e25353'></i>",
    title: 'Pro Needed',
    html: 'Could not verify Pro account.',
    confirmButtonText: 'Get Pro Access',
    background: '#fff0f3',
    color: '#b91c1c',
    showCloseButton: false
  });

  console.log('[DexterExtension] Swal result:', result);

  if (result.isConfirmed && userEmail) {
    console.log('[DexterExtension] Get Pro Access confirmed. Launching fetch for Stripe checkout...');
    try {
      const response = await fetch('https://dexterautobot.onrender.com/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail })
      });

      console.log('[DexterExtension] Stripe fetch response:', response);

      const data = await response.json();
      console.log('[DexterExtension] Stripe fetch data:', data);

      if (data.url) {
        window.open(data.url, '_blank');
      } else {
        await Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    icon: 'error',
    title: 'Payment Error',
    html: msg,
    confirmButtonText: 'OK',
    background: '#fff0f3',
    color: '#b91c1c',
    showCloseButton: false
  });
      }
    } catch (err) {
      console.error('[DexterExtension] Stripe fetch error:', err);
      await Swal.fire({
        icon: 'error',
        title: 'Payment Error',
        html: 'An error occurred while connecting to payment gateway.',
      });
    }
  }
}

async function showWarning(msg = 'There may be an issue.') {
  await Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    icon: 'warning',
    iconHtml: "<i class='fas fa-exclamation-triangle' style='color:#e6a100'></i>",
    title: 'Heads up!',
    html: msg,
    confirmButtonText: 'OK',
    background: '#fffbe6',
    color: '#9a6700',
    showCloseButton: false
  });
}

async function showError(msg = 'Something went wrong.') {
  await Swal.fire({
    showClass: { popup: 'swal2-animate-in' },
    hideClass: { popup: 'swal2-animate-out' },
    icon: 'error',
    title: 'Error',
    html: msg,
    confirmButtonText: 'OK',
    background: '#fff0f3',
    color: '#b91c1c',
    showCloseButton: false
  });
}

function showSearchingToast() {
  Swal.fire({
    toast: true,
    position: 'bottom-end',
    timer: 200,
    timerProgressBar: true,
    showConfirmButton: false,
    title: '🔎 Searching Jobs....',
    background: '#181818',
    color: '#f4f6fa'
  });
}

function showShiftFoundToast() {
  Swal.fire({
    toast: true,
    position: 'bottom-end',
    timer: 1300,
    timerProgressBar: true,
    showConfirmButton: false,
    icon: 'success',
    title: 'Shift found!',
    background: '#181818',
    color: '#f4f6fa'
  });
}