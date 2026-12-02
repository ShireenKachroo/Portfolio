
(function () {
  'use strict';

  const MEDIUM = 'https://medium.com/@kachrooshireen3';

  const ARTICLES = [
    {
      title: 'The AI Developer’s Dictionary: 25+ Terms You Should Know Before Building with AI',
      topic: 'AI & Engineering',
      description: 'A beginner-friendly guide to the terminology behind modern AI development, covering concepts worth understanding before building AI-powered applications.',
      readingTime: '',
      url: 'https://medium.com/@kachrooshireen3/the-ai-developers-dictionary-25-terms-you-should-know-before-building-with-ai-4d03b5f9b9f2',
      thumb: '',
      featured: true
    },
    {
      title: 'Accuracy vs Precision vs Recall: Understanding the Difference',
      topic: 'Machine Learning',
      description: 'A practical explanation of three essential classification metrics, how they differ, and why choosing the right one depends on the problem.',
      readingTime: '',
      url: 'https://medium.com/@kachrooshireen3/accuracy-vs-precision-vs-recall-understanding-the-difference-05dae16fa61a',
      thumb: '',
      featured: true
    },
    {
      title: 'Understanding Distributed Systems: How Multiple Machines Work as One',
      topic: 'Systems & Architecture',
      description: 'An introduction to distributed systems, exploring how multiple independent machines coordinate and work together to provide a unified service.',
      readingTime: '',
      url: 'https://medium.com/@kachrooshireen3/understanding-distributed-systems-how-multiple-machines-work-as-one-a187a6188cfa',
      thumb: '',
      featured: true
    },
    {
      title: 'Understanding Apache Kafka: The Distributed Event Streaming Platform',
      topic: 'Backend & Data Engineering',
      description: 'An introduction to Kafka and event streaming, exploring how applications publish, store and process streams of events.',
      readingTime: '',
      url: 'https://medium.com/@kachrooshireen3/understanding-apache-kafka-the-distributed-event-streaming-platform-7b270279f9af',
      thumb: '',
      featured: true
    }
  ];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));

  function articleHTML(a) {
    return `<li data-reveal>
      <a class="article-link" href="${esc(a.url)}" target="_blank" rel="noopener">
        <span class="article-topic">${esc(a.topic)}</span>
        <span>
          <h3 class="article-title">
            <span>${esc(a.title)}</span>
          </h3>
          <p class="article-desc">${esc(a.description)}</p>
          ${a.thumb ? `<img class="article-thumb" src="${esc(a.thumb)}" alt="" loading="lazy" width="88" height="64">` : ''}
        </span>
        <span class="article-meta">
          ${a.readingTime ? esc(a.readingTime) : ''}
          <span class="sr-only"> (opens Medium in a new tab)</span>
        </span>
      </a>
    </li>`;
  }

  function render() {
    document.querySelectorAll('[data-articles]').forEach((list) => {
      const limit = parseInt(list.dataset.limit || '0', 10);

      let items = list.hasAttribute('data-featured')
        ? ARTICLES.filter((a) => a.featured)
        : ARTICLES;

      if (limit) items = items.slice(0, limit);

      list.innerHTML = items.map(articleHTML).join('');
    });

    if (window.Site && window.Site.reveal) {
      window.Site.reveal(document);
    }
  }

  window.Site = window.Site || {};
  window.Site.articles = ARTICLES;
  window.Site.renderArticles = render;
})();
