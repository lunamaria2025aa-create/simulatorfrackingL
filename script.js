const stages = [
  'Presiona iniciar para comenzar la secuencia paso a paso.',
  'Preparación: llegan equipos, tanques, bombas y se delimita el área de trabajo.',
  'Perforación vertical: la broca desciende hasta acercarse a la formación de lutita.',
  'Cementación: el revestimiento y el cemento aíslan el pozo, especialmente cerca del acuífero.',
  'Perforación horizontal: el pozo se curva para recorrer la capa productora.',
  'Fracturación hidráulica: se inyectan fluidos a alta presión para crear microfracturas.',
  'Producción: el hidrocarburo fluye hacia la superficie junto con agua de retorno.'
];

let currentStage = 0;
let timer = null;
let playing = false;

const scene = document.querySelector('#scene');
const stageDescription = document.querySelector('#stageDescription');
const stageBadge = document.querySelector('#stageBadge');
const timelineItems = [...document.querySelectorAll('.timeline li')];

const controls = {
  pressure: document.querySelector('#pressure'),
  water: document.querySelector('#water'),
  sand: document.querySelector('#sand'),
  chem: document.querySelector('#chem')
};

function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function updateStage(stage) {
  currentStage = clamp(stage, 0, 6);

  scene.className = 'scene';

  if (currentStage > 0) {
    scene.classList.add(`stage-${currentStage}`);
  }

  stageDescription.textContent = stages[currentStage];
  stageBadge.textContent = `Etapa ${currentStage} / 6`;

  timelineItems.forEach(item => {
    item.classList.toggle(
      'active',
      Number(item.dataset.stage) === currentStage
    );
  });

  updateMetrics();
}

function nextStage() {
  if (currentStage >= 6) {
    stop();
    return;
  }

  updateStage(currentStage + 1);
}

function play() {
  if (playing) return;

  playing = true;

  if (currentStage === 6) {
    updateStage(0);
  }

  nextStage();
  timer = setInterval(nextStage, 2600);
}

function stop() {
  playing = false;
  clearInterval(timer);
  timer = null;
}

function updateMetrics() {
  const pressure = Number(controls.pressure.value);
  const water = Number(controls.water.value);
  const sand = Number(controls.sand.value);
  const chem = Number(controls.chem.value);

  const stageFactor = currentStage < 5 ? 0.55 : currentStage === 5 ? 0.85 : 1;

  const production = clamp(
    (pressure * 0.38 + water * 0.18 + sand * 0.36 - chem * 0.05) * stageFactor + 10
  );

  const waterRisk = clamp(
    water * 0.42 + chem * 0.35 + pressure * 0.12 + (currentStage >= 5 ? 10 : 0)
  );

  const seismic = clamp(
    pressure * 0.55 + water * 0.18 + (currentStage >= 5 ? 8 : 0) - sand * 0.08
  );

  setMetric('production', production);
  setMetric('waterRisk', waterRisk);
  setMetric('seismic', seismic);

  document.querySelector('#pressureValue').textContent = pressure;
  document.querySelector('#waterValue').textContent = water;
  document.querySelector('#sandValue').textContent = sand;
  document.querySelector('#chemValue').textContent = chem;

  const fractureHeight = clamp(pressure * 0.9 + water * 0.25, 35, 115);
  document.documentElement.style.setProperty('--fracture-height', `${fractureHeight}px`);

  const plume = document.querySelector('#riskPlume');

  if (waterRisk > 65 && currentStage >= 5) {
    plume.style.opacity = '.9';
    plume.style.height = `${waterRisk * 1.25}px`;
  } else {
    plume.style.opacity = '0';
    plume.style.height = '0';
  }
}

function setMetric(name, value) {
  document.querySelector(`#${name}Metric`).textContent = `${value}%`;
  document.querySelector(`#${name}Bar`).style.width = `${value}%`;
}

Object.values(controls).forEach(input => {
  input.addEventListener('input', updateMetrics);
});

document.querySelector('#startBtn').addEventListener('click', play);

document.querySelector('#pauseBtn').addEventListener('click', stop);

document.querySelector('#nextBtn').addEventListener('click', () => {
  stop();
  nextStage();
});

document.querySelector('#resetBtn').addEventListener('click', () => {
  stop();
  updateStage(0);
});

timelineItems.forEach(item => {
  item.addEventListener('click', () => {
    stop();
    updateStage(Number(item.dataset.stage));
  });
});

document.querySelectorAll('.question').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('#answerBox').textContent = button.dataset.answer;
  });
});

updateStage(0);
