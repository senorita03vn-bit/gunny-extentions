/*
	Editorial by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/

(function($) {

	var	$window = $(window),
		$head = $('head'),
		$body = $('body');

	// Breakpoints.
	breakpoints({
		xlarge:   [ '1281px',  '1680px' ],
		large:    [ '981px',   '1280px' ],
		medium:   [ '737px',   '980px'  ],
		small:    [ '481px',   '736px'  ],
		xsmall:   [ '361px',   '480px'  ],
		xxsmall:  [ null,      '360px'  ],
		'xlarge-to-max':    '(min-width: 1681px)',
		'small-to-xlarge':  '(min-width: 481px) and (max-width: 1680px)'
	});

	// Stops animations/transitions until the page has loaded.
	$window.on('load', function() {
		window.setTimeout(function() {
			$body.removeClass('is-preload');
		}, 100);
	});

	// Stops animations/transitions until the page has stopped resizing.
	var resizeTimeout;
	$window.on('resize', function() {
		$body.addClass('is-resizing');
		clearTimeout(resizeTimeout);
		resizeTimeout = setTimeout(function() {
			$body.removeClass('is-resizing');
		}, 100);
	});

	// Fixes object-fit images.
	if (!browser.canUse('object-fit') || browser.name == 'safari')
		$('.image.object').each(function() {
			var $this = $(this),
				$img = $this.children('img');
			$img.css('opacity', '0');
			$this
				.css('background-image', 'url("' + $img.attr('src') + '")')
				.css('background-size', $img.css('object-fit') ? $img.css('object-fit') : 'cover')
				.css('background-position', $img.css('object-position') ? $img.css('object-position') : 'center');
		});

	// Sidebar.
	var $sidebar = $('#sidebar'),
		$sidebar_inner = $sidebar.children('.inner');

	// Inactive by default on <= large.
	breakpoints.on('<=large', function() {
		$sidebar.addClass('inactive');
	});
	breakpoints.on('>large', function() {
		$sidebar.removeClass('inactive');
	});

	// Hack: Workaround for Chrome/Android scrollbar bug.
	if (browser.os == 'android' && browser.name == 'chrome')
		$('<style>#sidebar .inner::-webkit-scrollbar { display: none; }</style>')
			.appendTo($head);

	// Toggle.
	$('<a href="#sidebar" class="toggle">Toggle</a>')
		.appendTo($sidebar)
		.on('click', function(event) {
			event.preventDefault();
			event.stopPropagation();
			$sidebar.toggleClass('inactive');
		});

	// --- BỔ SUNG PHẦN QUẢN LÝ CLICK MENU + SECTION ---
	function showSection(id) {
		document.querySelectorAll('#main section').forEach(sec => {
			sec.style.display = (sec.id === id) ? 'block' : 'none';
		});
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	// Khi click menu (kể cả trong Electron)
	$sidebar.on('click', 'a', function(event) {
		let href = $(this).attr('href');
		let target = $(this).attr('target');

		if (!href || href === '#' || href === '') return;

		// Link nội bộ (#id)
		if (href.startsWith('#')) {
			event.preventDefault();
			event.stopPropagation();

			let id = href.substring(1);
			let section = document.getElementById(id);
			if (section) {
				showSection(id);
				if (breakpoints.active('<=large'))
					$sidebar.addClass('inactive');
			}
			return;
		}

		// Link ngoài (nếu có)
		if (target === '_blank') window.open(href);
		else window.location.href = href;
	});

	// Prevent bubbling trong sidebar
	$sidebar.on('click touchend touchstart touchmove', function(event) {
		if (breakpoints.active('>large')) return;
		event.stopPropagation();
	});

	// Hide sidebar khi click ngoài
	$body.on('click touchend', function(event) {
		if (breakpoints.active('>large')) return;
		$sidebar.addClass('inactive');
	});

	// Scroll lock (giữ nguyên logic cũ)
	$window.on('load.sidebar-lock', function() {
		var sh, wh, st;
		if ($window.scrollTop() == 1)
			$window.scrollTop(0);
		$window
			.on('scroll.sidebar-lock', function() {
				var x, y;
				if (breakpoints.active('<=large')) {
					$sidebar_inner
						.data('locked', 0)
						.css('position', '')
						.css('top', '');
					return;
				}
				x = Math.max(sh - wh, 0);
				y = Math.max(0, $window.scrollTop() - x);
				if ($sidebar_inner.data('locked') == 1) {
					if (y <= 0)
						$sidebar_inner
							.data('locked', 0)
							.css('position', '')
							.css('top', '');
					else
						$sidebar_inner.css('top', -1 * x);
				} else {
					if (y > 0)
						$sidebar_inner
							.data('locked', 1)
							.css('position', 'fixed')
							.css('top', -1 * x);
				}
			})
			.on('resize.sidebar-lock', function() {
				wh = $window.height();
				sh = $sidebar_inner.outerHeight() + 30;
				$window.trigger('scroll.sidebar-lock');
			})
			.trigger('resize.sidebar-lock');
	});

	// Menu opener (phó bản, sự kiện...)
	var $menu = $('#menu'),
		$menu_openers = $menu.children('ul').find('.opener');
	$menu_openers.each(function() {
		var $this = $(this);
		$this.on('click', function(event) {
			event.preventDefault();
			$menu_openers.not($this).removeClass('active');
			$this.toggleClass('active');
			$window.triggerHandler('resize.sidebar-lock');
		});
	});

	// Khi load xong trang → tự động hiển thị phần "sự kiện"
	document.addEventListener('DOMContentLoaded', function() {
		showSection('sukien');
	});

})(jQuery);
