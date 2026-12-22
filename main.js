$(function () {
  // Load logo
  $.get('pages/logo.html').then(function (logo) {
    $('header').html(logo);
    return $.get('pages/nav.html');
  }).then(function (nav) {
    $('nav').html(nav);
    return $.get('pages/accueil.html');
  }).then(function (accueil) {
    $('main').html(accueil);
    initSlider('.slides > img');

    return Promise.all([
      $.get('pages/carte.html'),
      $.get('pages/plan.html'),
      $.get('pages/nouvelles.html')
    ]).then(function ([carte, plan, nouvelles]) {
      setupButtons(accueil, carte, plan, nouvelles);
    });
  });

  function initSlider(selector) {
    $('.flexslider').flexslider({
      selector: selector,
      controlNav: false,
      directionNav: false,
      randomize: true
    });
    $('.flexslider').removeClass('hidden');
  }

  function setupButtons(accueil, carte, plan, nouvelles) {
    $('#accueil button').on('click', function () {
      updateButtons('#accueil');
      $('main').html(accueil);
      initSlider('.slides > img');
    });

    $('#nouvelles button').on('click', function () {
      updateButtons('#nouvelles');
      $('main').html(nouvelles);
      renderPosts();
    });

    $('#la-carte button').on('click', function () {
      updateButtons('#la-carte');
      $('main').html(carte);
      $('.flexslider').flexslider({
        selector: '.slides > a',
        controlNav: false
      });
      $('.flexslider').removeClass('hidden');
    });

    $('#plan-acces button').on('click', function () {
      updateButtons('#plan-acces');
      $('main').html(plan);
      $('.flexslider').flexslider({
        selector: '.slides > div',
        controlNav: false,
        slideShow: false,
        animation: 'slide'
      });
      $('.flexslider').removeClass('hidden');
    });
  }

  // Posts are edited through /admin and stored in data/nouvelles.json
  function renderPosts() {
    $.getJSON('data/nouvelles.json').then(function (data) {
      var posts = (data.posts || []).slice().sort(function (a, b) {
        return a.date < b.date ? 1 : -1;
      });
      var $posts = $('#posts').empty();
      posts.forEach(function (post) {
        var $article = $('<article class="margin-bottom">');
        $article.append($('<h3 class="h3">').text(post.title));
        var date = new Date(post.date + 'T00:00:00');
        $article.append($('<p class="text-muted">').append(
          $('<time>').attr('datetime', post.date).text(
            date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
          )
        ));
        (post.body || '').split(/\n\s*\n/).forEach(function (paragraph) {
          if (paragraph.trim()) {
            $article.append($('<p>').text(paragraph.trim()));
          }
        });
        $posts.append($article);
      });
    });
  }

  function updateButtons(activeId) {
    $('button').removeClass('btn-default').addClass('btn-primary');
    $(activeId).children('button').removeClass('btn-primary').addClass('btn-default');
  }
});
