const themeToggle = document.getElementById('themeToggle');
const projectSearch = document.getElementById('projectSearch');
const projectFilter = document.getElementById('projectFilter');
const projectsGrid = document.getElementById('projectsGrid');
const contactForm = document.getElementById('contactForm');

const state = {
  repos: [],
  events: []
};

const setTheme = theme => {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  localStorage.setItem('portfolioTheme', theme);
};

themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  setTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

const renderProjects = () => {
  const query = projectSearch.value.toLowerCase();
  const category = projectFilter.value;

  const filtered = state.repos.filter(repo => {
    const matchesName = repo.name.toLowerCase().includes(query) || (repo.description || '').toLowerCase().includes(query);
    const matchesCategory = category === 'all' || repo.topics?.includes(category.toLowerCase()) || repo.name.toLowerCase().includes(category.toLowerCase());
    return matchesName && matchesCategory;
  });

  if (!filtered.length) {
    projectsGrid.innerHTML = '<div class="project-card"><h3>No projects found</h3><p>Try another search term or category.</p></div>';
    return;
  }

  projectsGrid.innerHTML = filtered.map(repo => {
    const topics = repo.topics?.slice(0, 5) || [];
    const language = repo.language ? `<span class="project-tag">${repo.language}</span>` : '';
    const descriptions = repo.description || 'A strategic data science project with strong potential for business impact.';
    const demoLink = repo.homepage ? `<a href="${repo.homepage}" target="_blank">Live Demo</a>` : '';
    const imageSrc = getProjectImageSrc(repo);
    const imageAlt = `Screenshot for ${repo.name}`;
    return `
      <div class="project-card">
        <img src="${imageSrc}" alt="${imageAlt}" />
        <div>
          <h3>${repo.name}</h3>
          <p>${descriptions}</p>
          <div class="project-tags">
            ${language}
            ${topics.map(topic => `<span class="project-tag">${topic}</span>`).join('')}
          </div>
          <p><strong>Stars:</strong> ${repo.stargazers_count} · <strong>Forks:</strong> ${repo.forks_count}</p>
          <div class="project-actions">
            <a href="${repo.html_url}" target="_blank">GitHub</a>
            ${demoLink}
          </div>
        </div>
      </div>`;
  }).join('');
};

const imageMap = {
  'heartdiseaseprediction': 'heartdiseaseprediction.png',
  'datascienceinpython': 'datascienceinpython.png',
  'intermediateassessmentproject': 'intermediateproject.png'
};

const normalizeRepoName = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');

const getProjectImageSrc = repo => {
  const normalizedName = normalizeRepoName(repo.name);
  for (const token in imageMap) {
    if (normalizedName.includes(token)) {
      return imageMap[token];
    }
  }
  return buildPlaceholderImage(repo.name);
};

const buildPlaceholderImage = title => {
  const text = title.length > 22 ? title.slice(0, 22) + '...' : title;
  const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2563eb"/><stop offset="100%" stop-color="#14b8a6"/></linearGradient></defs><rect width="640" height="360" rx="24" fill="#0f172a"/><rect x="24" y="24" width="592" height="312" rx="20" fill="url(%23g)" opacity="0.18"/><text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, sans-serif" font-size="28" fill="#f8fafc">${text}</text><text x="50%" y="62%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, sans-serif" font-size="18" fill="#cbd5e1">Project screenshot placeholder</text></svg>`;
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
};

const fetchRepos = async () => {
  try {
    const response = await fetch('https://api.github.com/users/sylviaadoket-create/repos?per_page=100&sort=updated');
    const repos = await response.json();
    if (Array.isArray(repos)) {
      state.repos = repos.map(repo => ({
        ...repo,
        topics: repo.topics || []
      })).sort((a, b) => b.stargazers_count - a.stargazers_count);
      renderProjects();
    } else {
      throw new Error('GitHub data unavailable');
    }
  } catch (error) {
    projectsGrid.innerHTML = '<div class="project-card"><h3>Unable to load GitHub projects</h3><p>Please check your network or try again later.</p></div>';
    console.error(error);
  }
};

const fetchEvents = async () => {
  try {
    const response = await fetch('https://api.github.com/users/sylviaadoket-create/events/public');
    const events = await response.json();
    if (Array.isArray(events)) {
      state.events = events.slice(0, 5);
    }
  } catch (error) {
    console.error('Error loading GitHub activity', error);
  }
};

projectSearch.addEventListener('input', renderProjects);
projectFilter.addEventListener('change', renderProjects);
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  alert('Thank you! Your message has been submitted. This demo form can connect to a backend service for live delivery.');
  contactForm.reset();
});

window.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('portfolioTheme') || 'light';
  setTheme(savedTheme);
  fetchRepos();
  fetchEvents();
});
