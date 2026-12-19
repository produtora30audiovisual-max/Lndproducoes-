/* LND: motion do site (19/12). Logo em traço, vídeo dentro de "Apareça." e contador rolando no case. */
(function(){
  var D = document, W = window;
  var calm = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = W.matchMedia ? W.matchMedia('(max-width: 759px)').matches : false;
  var IO = 'IntersectionObserver' in W;
  function afterIntro(fn){
    if(!W.__lndIntro || W.__lndIntro.done) fn(); else W.addEventListener('lndintroend', fn, {once: true});
  }
  function seen(el, cb, opt){
    if(!IO){ cb(true); return null; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ cb(e.isIntersecting, io); }); }, opt || {});
    io.observe(el); return io;
  }

  /* ===== 29. logo em traço: desenha, preenche e brilha (uma vez por visita) ===== */
  (function(){
    if(calm) return;
    var link = D.querySelector('.site-header .logo-link'), img = link && link.querySelector('.logo-img');
    var P = ["M590 1185 C589 1185 581 1184 572 1183 C563 1182 553 1182 550 1181 C547 1181 541 1180 537 1179 C425 1162 311 1105 230 1024 C164 959 114 875 87 788 C81 767 74 736 71 719 C70 715 69 710 69 707 C68 705 67 698 67 692 C66 686 65 678 65 675 C64 667 64 581 65 572 C66 561 68 545 69 540 C70 532 71 526 73 517 C81 469 104 404 129 357 C177 266 239 198 325 142 C368 113 427 88 479 74 C537 59 578 54 639 55 C660 55 679 56 681 57 C683 57 690 58 697 59 C774 68 857 97 923 139 C1000 187 1060 249 1111 335 C1143 388 1172 469 1182 531 C1188 568 1189 583 1189 625 C1189 688 1184 724 1167 782 C1147 851 1112 919 1067 975 C987 1075 867 1149 742 1174 C712 1180 711 1180 675 1184 C660 1185 591 1186 590 1185Z","M681 1165 C723 1161 783 1146 827 1129 C973 1070 1084 956 1137 809 C1146 785 1158 739 1161 722 C1161 717 1163 711 1163 706 C1164 702 1165 697 1165 694 C1171 660 1170 579 1163 542 C1162 539 1161 531 1160 524 C1147 442 1104 348 1046 276 C1028 252 987 211 964 193 C896 139 812 99 730 83 C716 80 709 79 690 77 C686 76 678 75 674 75 C664 73 587 73 581 75 C579 75 571 76 564 77 C557 78 549 79 547 79 C545 80 540 80 535 81 C531 82 517 85 505 87 C459 98 405 119 364 142 C241 211 147 328 106 466 C100 486 91 527 89 544 C88 549 87 556 87 560 C82 596 82 654 87 690 C90 709 91 715 94 733 C100 763 109 792 122 825 C173 953 270 1055 395 1115 C439 1136 505 1156 547 1161 C552 1162 559 1163 562 1163 C565 1164 576 1165 586 1165 C596 1166 605 1167 606 1167 C607 1168 662 1167 681 1165Z","M837 829 C837 828 837 827 837 826 C838 825 888 824 949 824 L1060 824 L1060 745 C1060 676 1060 666 1063 666 C1066 666 1066 676 1066 748 L1066 830 L952 830 C890 830 838 829 837 829Z","M186 747 C186 676 186 666 189 666 C192 666 192 676 192 744 L192 822 L303 822 C400 822 414 822 414 825 C414 828 400 828 300 828 L186 828 L186 747Z","M697 808 C696 807 698 806 700 806 C705 806 707 802 703 799 C701 798 700 796 701 795 C702 794 699 792 696 791 C686 788 681 778 681 764 C681 750 686 742 697 738 C707 735 720 737 720 741 C720 744 718 744 710 743 C701 742 700 742 694 748 C688 754 687 757 688 769 C688 781 698 788 712 787 C717 786 720 786 720 788 C720 790 717 792 711 793 C705 793 702 796 706 796 C711 796 713 802 709 806 C705 810 699 811 697 808Z","M370 792 C370 791 370 779 369 764 L369 738 L382 738 C397 738 402 741 403 752 C403 762 397 768 385 770 L375 771 L375 781 C375 786 374 791 372 792 C371 792 370 792 370 792Z","M424 765 L424 738 L438 738 C450 738 452 739 456 743 C461 750 459 763 452 765 C448 766 448 767 451 773 C453 776 456 781 458 784 C463 790 463 792 458 792 C456 792 453 788 449 781 C444 773 442 770 439 770 C436 770 433 770 432 770 C432 769 431 774 431 780 C431 788 430 791 427 792 C424 792 424 789 424 765Z","M488 787 C475 776 476 749 490 740 C508 729 528 740 528 760 C529 777 528 778 521 785 C515 791 513 792 504 792 C497 792 493 791 488 787Z","M552 792 C552 791 552 779 551 764 L551 738 L566 738 C580 738 581 738 587 745 C591 749 594 753 594 755 C596 782 588 792 562 792 C557 792 552 792 552 792Z","M623 788 C618 783 618 782 617 760 C617 742 617 738 620 738 C622 738 623 742 623 758 C623 776 623 778 627 782 C633 788 643 788 648 782 C651 778 652 774 652 758 C652 740 652 738 656 738 C659 738 659 738 658 778 C658 780 656 784 653 787 C646 794 631 794 623 788Z","M747 785 C743 781 740 777 740 775 C739 756 741 748 747 742 C754 735 773 735 781 742 C787 748 789 755 788 774 C788 777 785 781 781 785 C775 791 773 792 764 792 C755 792 753 791 747 785Z","M812 792 C812 791 812 779 811 764 L811 738 L826 738 C844 738 848 742 832 742 C826 742 820 742 820 742 C818 742 818 743 817 754 C817 759 817 759 828 760 C837 760 840 761 840 763 C840 765 837 766 828 766 L817 767 L817 776 L817 785 L830 786 C839 786 842 787 842 789 C842 791 839 792 827 792 C819 792 812 792 812 792Z","M861 789 C859 785 860 784 868 786 C877 788 884 786 887 781 C890 776 886 772 876 767 C870 764 865 760 863 758 C860 753 861 745 864 741 C869 735 892 735 892 741 C892 744 890 744 882 743 C874 742 872 742 869 746 C865 752 867 756 879 761 C895 768 898 778 889 787 C885 791 882 792 873 792 C865 792 862 791 861 789Z","M519 778 C521 775 522 769 522 763 C522 755 521 753 516 748 C504 736 488 743 487 761 C485 774 490 783 499 786 C507 788 516 784 519 778Z","M779 778 C781 775 782 769 782 763 C782 755 781 753 776 748 C772 744 768 742 764 742 C754 742 746 751 746 763 C746 775 750 783 759 786 C767 788 776 784 779 778Z","M582 781 C590 774 590 752 581 747 C578 745 572 744 568 743 L559 743 L558 765 L558 787 L568 786 C574 785 580 783 582 781Z","M392 762 C397 759 397 750 393 746 C391 745 387 743 383 743 C376 743 375 743 374 751 C374 755 374 760 375 761 C376 764 387 765 392 762Z","M449 760 C457 753 448 741 437 742 C431 743 431 744 431 752 C431 757 431 762 431 762 C432 764 446 762 449 760Z","M750 733 C750 727 754 725 766 725 C776 725 777 725 776 728 C773 734 771 734 764 731 C758 728 758 728 754 731 C752 733 750 734 750 733Z","M695 684 C691 682 671 665 651 647 C572 573 538 542 536 542 C535 542 534 548 534 554 C534 561 533 571 533 576 C533 581 532 587 532 590 C532 594 532 594 498 594 L465 594 L465 532 C465 460 466 458 482 444 C490 436 491 436 504 436 C529 436 531 438 617 518 C669 567 681 578 682 578 C683 578 683 574 683 570 C684 565 684 556 685 550 C685 544 686 537 686 536 C686 532 689 532 719 532 L752 532 L752 596 C751 657 751 659 746 668 C740 682 732 687 716 688 C706 688 701 687 695 684Z","M278 561 L278 438 L315 438 L352 438 L352 529 L352 620 L444 620 L536 620 L536 652 L536 684 L407 684 L278 684 L278 561Z","M770 683 C769 680 771 662 773 654 C773 652 775 644 776 636 L778 622 L811 622 C828 622 845 621 847 621 C849 621 855 620 861 619 C879 617 889 612 899 602 C910 589 918 572 919 559 C923 527 899 506 854 503 C844 502 836 501 834 501 C832 501 801 500 763 500 L696 500 L697 494 C700 482 710 464 721 454 C739 438 744 437 814 437 C880 437 890 438 912 445 C954 459 983 488 993 525 C998 542 997 578 992 592 C979 629 958 653 923 670 C900 681 889 683 828 684 C796 684 770 684 770 683Z","M186 422 L186 342 L300 342 C375 342 414 343 414 344 C414 345 376 346 306 346 C247 346 197 347 196 347 C194 347 193 364 192 424 C192 492 192 502 189 502 C186 502 186 491 186 422Z","M1060 424 C1059 364 1058 347 1056 347 C1055 347 1005 346 945 346 C873 346 836 345 837 344 C838 343 878 342 952 342 L1066 342 L1066 422 C1066 491 1066 502 1063 502 C1060 502 1060 492 1060 424Z","M230 389 L230 374 L237 374 C249 374 255 383 248 391 C247 393 247 394 248 395 C249 395 250 398 251 400 C252 406 247 405 244 398 C241 391 235 391 235 398 C235 401 234 403 232 404 C231 404 230 400 230 389Z","M258 403 C258 402 258 396 258 388 L258 375 L267 374 C277 374 280 377 270 378 C265 379 263 380 263 383 C263 386 265 387 268 388 C276 388 276 392 268 392 C263 392 262 393 262 396 C262 399 263 400 269 400 C273 400 276 401 276 402 C276 404 258 405 258 403Z","M284 401 C280 396 281 380 285 377 C290 373 298 374 301 378 C304 383 301 385 296 381 C293 378 292 378 289 380 C286 383 285 391 287 397 C289 401 294 401 298 398 C301 394 303 397 300 401 C297 405 287 405 284 401Z","M321 400 C312 390 319 376 332 376 C343 376 347 380 347 390 C347 400 343 404 333 404 C327 404 324 403 321 400Z","M245 385 C247 381 243 378 238 379 C235 379 234 383 235 386 C237 389 244 388 245 385Z"]; /* contornos da logo oficial (logo-lnd-oficial.png), traçados */
    if(!link || !img || !P || !P.length) return;
    try{ if(sessionStorage.getItem('lndLogoTraco') === '1' && !/[?&]logotraco/.test(location.search)) return; }catch(e){}
    var NS = 'http://www.w3.org/2000/svg';
    var svg = D.createElementNS(NS, 'svg');
    /* mesmo enquadramento do PNG do topo: o círculo ocupa 4..91 de 96 px */
    svg.setAttribute('viewBox', '8 2 1249 1249'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'mo-logo');
    var shine = 'mo-sh' + Math.floor(performance.now());
    svg.innerHTML = '<defs><linearGradient id="' + shine + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="' + shine + 'c"><path d="' + P.join(' ') + '" clip-rule="evenodd"/></clipPath></defs>' +
      '<circle class="mo-disco" cx="626" cy="620" r="560"/>' +
      '<g class="mo-traco">' + P.map(function(d, i){ return '<path pathLength="1" style="--i:' + (i % 9) + '" d="' + d + '"/>'; }).join('') + '</g>' +
      '<path class="mo-cheio" fill-rule="evenodd" d="' + P.join(' ') + '"/>' +
      '<g clip-path="url(#' + shine + 'c)"><rect class="mo-brilho" x="-500" y="0" width="420" height="1254" fill="url(#' + shine + ')"/></g>';
    link.classList.add('mo-logo-wrap');
    link.appendChild(svg);
    function go(){
      try{ sessionStorage.setItem('lndLogoTraco', '1'); }catch(e){}
      link.classList.add('mo-logo-pre');
      requestAnimationFrame(function(){ link.classList.add('mo-logo-go'); });
      setTimeout(function(){ link.classList.remove('mo-logo-go', 'mo-logo-pre', 'mo-logo-wrap'); if(svg.parentNode) svg.parentNode.removeChild(svg); }, 2100);
    }
    afterIntro(function(){ setTimeout(go, 150); });
  })();

  /* ===== 12. vídeo dentro de "Apareça.": a câmera afasta até a palavra caber ===== */
  (function(){
    if(calm || !W.HTMLCanvasElement) return;
    var h1 = D.querySelector('.hero h1'), vid = D.querySelector('.hero-video');
    var span = h1 && h1.querySelector('.ln > span');
    if(!h1 || !vid || !span) return;
    var tn = span.firstChild; if(!tn || tn.nodeType !== 3) return;
    var host = h1.parentNode, cv, ctx, marker, boxes = [], dpr = 1, M = {}, on = false, vis = true, raf = 0, last = 0, t0 = 0;
    var FPS = small ? 66 : 40, ZOOM = 1700;
    function setup(){
      marker = D.createElement('i'); marker.setAttribute('aria-hidden', 'true');
      marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      span.appendChild(marker);
      cv = D.createElement('canvas'); cv.className = 'mo-letra'; cv.setAttribute('aria-hidden', 'true');
      host.appendChild(cv); ctx = cv.getContext('2d');
    }
    function measure(){
      var hr = host.getBoundingClientRect(), sr = span.getBoundingClientRect(), cs = getComputedStyle(h1);
      var pad = 24, txt = tn.data, i, r = D.createRange();
      dpr = Math.min(2, W.devicePixelRatio || 1);
      var x0 = sr.left - hr.left - pad, y0 = sr.top - hr.top - pad, w = sr.width + pad * 2, hh = sr.height + pad * 2;
      cv.style.left = x0 + 'px'; cv.style.top = y0 + 'px'; cv.style.width = w + 'px'; cv.style.height = hh + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
      boxes = [];
      for(i = 0; i < txt.length; i++){
        if(!txt[i].trim()) continue;
        r.setStart(tn, i); r.setEnd(tn, i + 1);
        var b = r.getBoundingClientRect();
        boxes.push({t: txt[i].toUpperCase(), x: b.left - hr.left - x0});
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      ctx.textBaseline = 'alphabetic';
      M = {w: w, h: hh, base: marker.getBoundingClientRect().top - hr.top - y0, lw: Math.max(1, parseFloat(cs.fontSize) / 90)};
    }
    function draw(now){
      var w = M.w, hh = M.h; if(!w) return;
      var k = Math.min(1, (now - t0) / ZOOM), z = 1 + 1.6 * Math.pow(1 - k, 3);
      /* as letras primeiro (máscara), depois o vídeo só por dentro delas */
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, hh);
      ctx.fillStyle = '#0D0B0C';
      boxes.forEach(function(b){ ctx.fillText(b.t, b.x, M.base); });
      var sw = vid.videoWidth, sh = vid.videoHeight;
      if(sw && sh && vid.readyState >= 2){
        ctx.globalCompositeOperation = 'source-atop';
        var s = Math.max(w / sw, hh / sh) * z, dw = sw * s, dh = sh * s;
        try{ ctx.drawImage(vid, (w - dw) / 2, (hh - dh) / 2.4, dw, dh); }catch(e){}
        ctx.fillStyle = 'rgba(13,11,12,.22)'; ctx.fillRect(0, 0, w, hh);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = M.lw; ctx.strokeStyle = 'rgba(13,11,12,.55)';
      boxes.forEach(function(b){ ctx.strokeText(b.t, b.x, M.base); });
    }
    function loop(now){
      raf = 0;
      if(!on || !vis || D.hidden) return;
      if(now - last >= FPS){ last = now; draw(now); }
      raf = requestAnimationFrame(loop);
    }
    function kick(){ if(on && vis && !raf) raf = requestAnimationFrame(loop); }
    function start(){
      setup(); measure(); on = true; t0 = performance.now(); draw(t0);
      h1.classList.add('mo-oca'); cv.classList.add('on');
      kick();
    }
    afterIntro(function(){ setTimeout(function(){ try{ start(); }catch(e){ if(cv) cv.remove(); h1.classList.remove('mo-oca'); on = false; } }, 1150); });
    seen(h1, function(v){ vis = v; kick(); }, {rootMargin: '80px 0px'});
    D.addEventListener('visibilitychange', kick);
    var rz = 0;
    W.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(function(){ if(on){ measure(); draw(performance.now()); } }, 150); });
    if(D.fonts && D.fonts.ready) D.fonts.ready.then(function(){ if(on){ measure(); draw(performance.now()); } });
  })();

  /* ===== 02. contador rolando: 481 vídeos e 13 lojas do case; também o contador "desde 2027" (W.__lndOdo) ===== */
  function odo(row, acende){
    if(!row || row.__odo) return; row.__odo = 1;
    var els = [].slice.call(row.querySelectorAll('.stat-num')).filter(function(el){ return /^\d+$/.test(el.textContent.trim()); });
    if(!els.length) return;
    function lit(v){ if(acende && W.__lndLit) W.__lndLit(v); }
    if(calm || !IO){ lit(481); return; }
    var items = els.map(function(el){
      var target = parseInt(el.getAttribute('data-target') || el.textContent, 10), s = String(target), cols = [];
      var sr = D.createElement('span'); sr.className = 'mo-sr'; sr.textContent = s;
      var wrap = D.createElement('span'); wrap.className = 'mo-odo'; wrap.setAttribute('aria-hidden', 'true');
      for(var i = 0; i < s.length; i++){
        var c = D.createElement('span'); c.className = 'mo-dig';
        var strip = D.createElement('span'); strip.className = 'mo-fita';
        strip.textContent = '0 1 2 3 4 5 6 7 8 9 0'.split(' ').join('\n');
        c.appendChild(strip); wrap.appendChild(c); cols.push({el: c, strip: strip, p: s.length - 1 - i, last: 0});
      }
      var bar = D.createElement('span'); bar.className = 'mo-barra'; bar.setAttribute('aria-hidden', 'true');
      return {el: el, target: target, cols: cols, wrap: wrap, bar: bar, sr: sr, txt: s};
    });
    var started = false;
    seen(row, function(v, io){
      if(!v || started) return; started = true; if(io) io.disconnect();
      items.forEach(function(it){ it.el.textContent = ''; it.el.appendChild(it.sr); it.el.appendChild(it.wrap); it.el.appendChild(it.bar); it.el.classList.add('mo-odo-on'); });
      var t0 = performance.now(), dur = 1900;
      (function step(now){
        var p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        items.forEach(function(it){
          var v = e * it.target;
          it.cols.forEach(function(c){
            var unit = Math.pow(10, c.p), whole = Math.floor(v / unit), pos = whole % 10;
            if(c.p === 0) pos = v % 10;
            else { var rem = v % unit, t = rem - (unit - 1); if(t > 0) pos += t; }
            c.strip.style.transform = 'translateY(' + (-pos * 100 / 11) + '%)';
            var d = whole % 10;
            if(d !== c.last){ c.last = d; c.el.classList.remove('mo-pisca'); void c.el.offsetWidth; c.el.classList.add('mo-pisca'); }
          });
          it.bar.style.transform = 'scaleX(' + e.toFixed(4) + ')';
          if(it.target === 481) lit(Math.round(v));
        });
        if(p < 1) requestAnimationFrame(step);
        else items.forEach(function(it){
          lit(481);
          it.el.classList.add('mo-trava');
          setTimeout(function(){ it.el.classList.remove('mo-trava'); }, 1400);
        });
      })(t0);
    }, {threshold: 0.35});
  }
  odo(D.querySelector('.case-stats'), true);
  W.__lndOdo = function(row){ odo(row, false); };
})();
