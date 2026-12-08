(function () {
	try {
		var saved = null;
		var match = document.cookie.match(/(?:^|; )cot_theme=([^;]*)/);
		if (match) {
			var cval = decodeURIComponent(match[1]);
			if (cval === 'light' || cval === 'dark' || cval === 'system') {
				saved = cval;
			}
		}
		if (!saved) {
			saved =
				window.localStorage.getItem('color-theme') ||
				window.localStorage.getItem('lattice_theme');
		}
		var prefersDark =
			window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
		var resolved = saved === 'light' || saved === 'dark' ? saved : prefersDark ? 'dark' : 'light';
		document.documentElement.setAttribute('data-theme', resolved);
	} catch (e) {
		document.documentElement.setAttribute('data-theme', 'dark');
	}
})();
