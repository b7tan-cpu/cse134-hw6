'use strict';
// The surrounding page owns the preference; the element observes its attribute.
const activityControl = document.querySelector('[data-activity-compact]');
const activity = document.querySelector('repo-activity');
if (activityControl && activity) {
    const key = 'hw6-activity-compact';
    function setCompact(compact) {
        activity.toggleAttribute('compact', compact);
        activityControl.setAttribute('aria-pressed', String(compact));
        activityControl.textContent = compact ? 'Use expanded view' : 'Use compact view';
    }
    let compact = false;
    try { compact = localStorage.getItem(key) === 'true'; } catch { /* Storage is optional. */ }
    setCompact(compact);
    activityControl.hidden = false;
    activityControl.addEventListener('click', () => {
        compact = !activity.hasAttribute('compact');
        setCompact(compact);
        try { localStorage.setItem(key, String(compact)); } catch { /* Keep this page usable. */ }
    });
}
