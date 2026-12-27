const HEADER_HTML = `
<div class="user">
  <img class="avatar" src="assets/avatar.jpg" alt="Profile photo">
  <div>
    <span class="user_name">Fortune</span>
    <span class="user_note">Ready to train today?</span>
  </div>
</div>
<span class="pro_badge">Pro
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3 7l5 4 4-7 4 7 5-4-2 12H5L3 7z"/></svg>
</span>`;

document.querySelector("[data-header]").innerHTML = HEADER_HTML;
