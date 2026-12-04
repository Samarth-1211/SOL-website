/**
 * Inline <head> scripts, run before first paint. They live in a plain
 * module (not a "use client" one) so the server layout receives real
 * strings — exports of client modules arrive on the server as references.
 */

/**
 * Motion: opt into reveal start states (so nothing flashes in then hides),
 * unless the user prefers reduced motion. If <Motion> hasn't started
 * within 4s, show everything.
 */
const motion = `(function(){var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('motion')},4000)})();`;

/**
 * Intro: plays once per session, only when the visitor lands on the home
 * page, and never with reduced motion. Sets `intro-on` (overlay visible,
 * page locked) or `intro-skip`; a failsafe clears it if the app never starts.
 */
const intro = `(function(){var d=document.documentElement;try{if(location.pathname!=='/'||matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('sol-intro')){d.classList.add('intro-skip');return}d.classList.add('intro-on');setTimeout(function(){if(d.classList.contains('intro-on')){d.classList.remove('intro-on');d.classList.add('intro-skip')}},9000)}catch(e){d.classList.add('intro-skip')}})();`;

export const bootScript = motion + intro;
