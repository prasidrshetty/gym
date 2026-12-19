const wheelServices = Array.isArray(window.GYM_CONFIG?.services) ? window.GYM_CONFIG.services : [];
const wheelStage = document.querySelector('#wheel-stage');

if (wheelStage && wheelServices.length) {
  const labelsContainer = document.querySelector('#wheel-labels');
  const mobileOptions = document.querySelector('#wheel-mobile-options');
  const ring = document.querySelector('#wheel-ring');
  const image = document.querySelector('#wheel-image');
  const count = document.querySelector('#wheel-count');
  const progressCount = document.querySelector('#wheel-progress-current');
  const title = document.querySelector('#wheel-service-title');
  const description = document.querySelector('#wheel-service-description');
  const tags = document.querySelector('#wheel-tags');
  const progressBars = [...document.querySelectorAll('.wheel-progress span')];
  const serviceSelect = document.querySelector('#service');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stepAngle = 360 / wheelServices.length;
  const labels = [];
  const mobileLabels = [];
  let selected = 0;
  let currentRotation = 0;
  let targetRotation = 0;
  let frame = null;
  let dragging = false;
  let lastPointerAngle = 0;
  let lastWheelTime = 0;

  const modulo = (value, length) => ((value % length) + length) % length;
  const pad = (value) => String(value).padStart(2, '0');

  wheelServices.forEach((service, index) => {
    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'wheel-label';
    label.textContent = service.name;
    label.setAttribute('aria-label', `Show ${service.name}`);
    label.addEventListener('click', () => goTo(index));
    labelsContainer.appendChild(label);
    labels.push(label);

    const mobileLabel = document.createElement('button');
    mobileLabel.type = 'button';
    mobileLabel.className = 'wheel-mobile-option';
    mobileLabel.textContent = service.name;
    mobileLabel.setAttribute('aria-label', `Show ${service.name}`);
    mobileLabel.addEventListener('click', () => goTo(index));
    mobileOptions.appendChild(mobileLabel);
    mobileLabels.push(mobileLabel);

    const option = document.createElement('option');
    option.value = service.name;
    option.textContent = service.name;
    serviceSelect.appendChild(option);
  });

  function positionWheel(rotation) {
    currentRotation = rotation;
    ring.style.transform = `rotate(${rotation}deg)`;
    const center = wheelStage.clientWidth / 2;
    const radius = center * 0.88;

    labels.forEach((label, index) => {
      const angle = (-90 + index * stepAngle + rotation) * Math.PI / 180;
      label.style.left = `${center + Math.cos(angle) * radius}px`;
      label.style.top = `${center + Math.sin(angle) * radius}px`;
    });
  }

  function showService(index) {
    selected = modulo(index, wheelServices.length);
    const service = wheelServices[selected];
    count.textContent = `${pad(selected + 1)} / ${pad(wheelServices.length)}`;
    progressCount.textContent = pad(selected + 1);
    title.textContent = service.name.toUpperCase();
    description.textContent = service.description;
    image.src = service.image;
    image.alt = `Illustrative scene for ${service.name}`;
    tags.replaceChildren();
    (service.tags || []).forEach((tag) => {
      const span = document.createElement('span');
      span.textContent = tag;
      tags.appendChild(span);
    });
    labels.forEach((label, labelIndex) => {
      const active = labelIndex === selected;
      label.classList.toggle('is-active', active);
      label.setAttribute('aria-pressed', String(active));
    });
    mobileLabels.forEach((label, labelIndex) => {
      const active = labelIndex === selected;
      label.classList.toggle('is-active', active);
      label.setAttribute('aria-pressed', String(active));
    });
    progressBars.forEach((bar, barIndex) => bar.classList.toggle('is-active', barIndex <= selected));
  }

  function animateTo(target) {
    targetRotation = target;
    if (frame !== null) cancelAnimationFrame(frame);
    if (reducedMotion.matches) {
      positionWheel(target);
      frame = null;
      return;
    }
    const start = currentRotation;
    const change = target - start;
    const startTime = performance.now();
    const duration = 620;

    function tick(now) {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      positionWheel(start + change * eased);
      if (elapsed < 1) frame = requestAnimationFrame(tick);
      else frame = null;
    }
    frame = requestAnimationFrame(tick);
  }

  function goTo(index) {
    const destination = modulo(index, wheelServices.length);
    let difference = modulo(destination - selected, wheelServices.length);
    if (difference > wheelServices.length / 2) difference -= wheelServices.length;
    showService(destination);
    animateTo(targetRotation - difference * stepAngle);
  }

  function step(direction) {
    showService(selected + direction);
    animateTo(targetRotation - direction * stepAngle);
  }

  function pointerAngle(event) {
    const rect = wheelStage.getBoundingClientRect();
    return Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2) * 180 / Math.PI;
  }

  wheelStage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('.wheel-label')) return;
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    wheelStage.setPointerCapture(event.pointerId);
    wheelStage.classList.add('is-dragging');
  });

  wheelStage.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let change = angle - lastPointerAngle;
    if (change > 180) change -= 360;
    if (change < -180) change += 360;
    positionWheel(currentRotation + change);
    lastPointerAngle = angle;
  });

  function finishDrag(event) {
    if (!dragging) return;
    dragging = false;
    wheelStage.classList.remove('is-dragging');
    if (wheelStage.hasPointerCapture(event.pointerId)) wheelStage.releasePointerCapture(event.pointerId);
    const stepNumber = Math.round(-currentRotation / stepAngle);
    showService(stepNumber);
    animateTo(-stepNumber * stepAngle);
  }

  wheelStage.addEventListener('pointerup', finishDrag);
  wheelStage.addEventListener('pointercancel', finishDrag);

  wheelStage.addEventListener('wheel', (event) => {
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheelTime < 420) return;
    lastWheelTime = now;
    step(event.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  wheelStage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      step(-1);
    }
  });

  document.querySelector('#wheel-prev').addEventListener('click', () => step(-1));
  document.querySelector('#wheel-next').addEventListener('click', () => step(1));
  document.querySelector('#wheel-enquire').addEventListener('click', () => {
    serviceSelect.value = wheelServices[selected].name;
    document.querySelector('#book').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    window.setTimeout(() => document.querySelector('#full-name').focus({ preventScroll: true }), reducedMotion.matches ? 0 : 450);
  });
  window.addEventListener('resize', () => positionWheel(currentRotation));

  showService(0);
  positionWheel(0);
}
