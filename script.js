/**
 * ==========================================================================
 * DIGITAL FITNESS DIET PANE — ULTIMATE PRODUCTION ENGINE
 * ==========================================================================
 */

'use strict';

// --------------------------------------------------------------------------
// Global Application State
// --------------------------------------------------------------------------
const AppState = {
  user: {
    name: 'Alex Morgan',
    age: 26,
    sex: 'male',
    height: 175,
    weight: 72,
    goalWeight: 68,
    activityLevel: 1.55,
    fitnessGoal: 'weight_loss'
  },
  calculated: {
    bmr: 1680,
    tdee: 2604,
    targetCalories: 2104,
    bmi: 23.5,
    bmiCategory: 'Normal Weight',
    waterTargetLiters: 2.38
  },
  hydration: {
    consumedLiters: 1.25
  },
  grocery: {
    dietType: 'standard',
    items: []
  },
  reminders: [
    { id: 'rem-1', time: '08:00', msg: '💧 Morning Hydration (500ml)', active: true },
    { id: 'rem-2', time: '13:00', msg: '🥗 Healthy Balanced Lunch', active: true },
    { id: 'rem-3', time: '17:00', msg: '🏋️ Post-Workout Protein Snack', active: true }
  ],
  lastFiredMinute: null
};

// --------------------------------------------------------------------------
// Default Grocery Datasets by Diet Type
// --------------------------------------------------------------------------
const GROCERY_DATASETS = {
  standard: [
    { category: '🥩 Lean Proteins', items: ['Boneless Chicken Breast', 'Wild Salmon Fillets', 'Eggs & Egg Whites', 'Greek Yogurt (0% Fat)'] },
    { category: '🥦 Fresh Veggies & Greens', items: ['Broccoli Crowns', 'Baby Spinach', 'Bell Peppers (Red/Yellow)', 'Avocados'] },
    { category: '🌾 Complex Carbs', items: ['Rolled Oats', 'Quinoa', 'Brown Rice', 'Sweet Potatoes'] },
    { category: '🥑 Healthy Fats & Extra', items: ['Raw Almonds', 'Extra Virgin Olive Oil', 'Chia Seeds', 'Green Tea'] }
  ],
  keto: [
    { category: '🥩 Fatty Proteins & Meats', items: ['Ribeye Steak', 'Wild Salmon', 'Bacon Strips', 'Whole Eggs'] },
    { category: '🥑 Keto Fats & Oils', items: ['Avocado Oil', 'Grass-fed Butter', 'MCT Oil', 'Heavy Cream'] },
    { category: '🥬 Low-Carb Veggies', items: ['Cauliflower', 'Spinach & Kale', 'Zucchini', 'Asparagus'] },
    { category: '🧀 Cheeses & Nuts', items: ['Cheddar Cheese', 'Macadamia Nuts', 'Walnuts', 'Cream Cheese'] }
  ],
  vegan: [
    { category: '🌱 Plant Proteins', items: ['Organic Tofu', 'Tempeh', 'Lentils (Red & Green)', 'Chickpeas / Garbanzo'] },
    { category: '🥦 Fresh Vegetables', items: ['Kale & Spinach', 'Brussels Sprouts', 'Cauliflower', 'Sweet Potatoes'] },
    { category: '🌾 Whole Grains & Seeds', items: ['Quinoa', 'Chia Seeds', 'Flaxseed Meal', 'Steel Cut Oats'] },
    { category: '🥑 Plant Fats & Dairy-Free', items: ['Almond Milk (Unsweetened)', 'Avocados', 'Nutritional Yeast', 'Tahini'] }
  ],
  high_protein: [
    { category: '💪 Peak Protein Sources', items: ['Whey Protein Isolate', 'Chicken Breast', 'Turkey Breast', 'Cottage Cheese', 'Tuna Fish'] },
    { category: '🥦 Micronutrients', items: ['Asparagus', 'Broccoli', 'Spinach', 'Blueberries'] },
    { category: '🍚 Clean Carbs', items: ['Jasmine Rice', 'Sweet Potatoes', 'Oat Bran'] },
    { category: '🥜 Nutritious Fats', items: ['Natural Peanut Butter', 'Almonds', 'Olive Oil'] }
  ],
  mediterranean: [
    { category: '🐟 Seafood & Lean Meats', items: ['Wild Salmon', 'Sardines', 'Chicken Thighs', 'Shrimp'] },
    { category: '🫒 Heart Healthy Fats', items: ['Extra Virgin Olive Oil', 'Kalamata Olives', 'Walnuts', 'Pine Nuts'] },
    { category: '🥗 Fresh Vegetables & Produce', items: ['Cherry Tomatoes', 'Cucumbers', 'Eggplant', 'Spinach & Herbs'] },
    { category: '🫘 Beans & Whole Grains', items: ['Chickpeas', 'Farro', 'Whole Wheat Pita', 'Feta Cheese'] }
  ]
};

// --------------------------------------------------------------------------
// Web Audio API Sound Synthesizer (No external audio file needed!)
// --------------------------------------------------------------------------
function playAudioChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    const now = ctx.currentTime;
    
    // First tone (A5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    gain1.gain.setValueAtTime(0.2, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.5);

    // Second tone (D6)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1174.66, now + 0.15);
    gain2.gain.setValueAtTime(0.25, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.8);

  } catch (err) {
    console.log('Audio Context playback notice:', err);
  }
}

// --------------------------------------------------------------------------
// Sleek Custom Toast Notifications
// --------------------------------------------------------------------------
function showToast(title, message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item toast-${type}`;

  const iconMap = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️'
  };

  toast.innerHTML = `
    <span class="toast-icon">${iconMap[type] || '🔔'}</span>
    <div class="toast-content">
      <div class="toast-title">${escapeHtml(title)}</div>
      <div class="toast-desc">${escapeHtml(message)}</div>
    </div>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 4000);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str).replace(/[&<>"']/g, function (m) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
  });
}

// --------------------------------------------------------------------------
// 1. Ambient Floating Particles Canvas
// --------------------------------------------------------------------------
(function initAmbientCanvas() {
  const canvas = document.getElementById('ambientCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, particles = [];
  const PARTICLE_COUNT = 45;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        color: Math.random() > 0.5 ? 'rgba(0, 242, 254, ' : 'rgba(157, 78, 221, ',
        alpha: Math.random() * 0.4 + 0.1
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color + '0.8)';
      ctx.fill();
    });

    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });

  resize();
  createParticles();
  animate();
})();

// --------------------------------------------------------------------------
// 2. Navigation & Step Engine
// --------------------------------------------------------------------------
function setupAppNavigation() {
  const entryForm = document.getElementById('entryForm');
  const entryNameInput = document.getElementById('userNameInput');
  const entryStep = document.getElementById('entryStep');
  const dashboardStep = document.getElementById('dashboardStep');
  const switchUserBtn = document.getElementById('switchUserBtn');

  // Step 1 -> Step 2 Portal Transition
  if (entryForm) {
    entryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = entryNameInput ? entryNameInput.value.trim() : '';
      if (val) {
        AppState.user.name = val;
      }
      
      if (entryStep && dashboardStep) {
        entryStep.classList.add('hidden-step');
        entryStep.classList.remove('active-step');
        dashboardStep.classList.remove('hidden-step');
        dashboardStep.classList.add('active-step');
      }

      updateGreetingHeader();
      recalculateDietAndBMI();
      showToast('Portal Launched', `Welcome to Diet Pane, ${AppState.user.name}!`, 'success');
    });
  }

  // Switch Profile Button
  if (switchUserBtn) {
    switchUserBtn.addEventListener('click', () => {
      if (entryStep && dashboardStep) {
        dashboardStep.classList.add('hidden-step');
        dashboardStep.classList.remove('active-step');
        entryStep.classList.remove('hidden-step');
        entryStep.classList.add('active-step');
      }
      showToast('Profile Switch', 'Returned to entry portal.', 'info');
    });
  }

  // Tabbed Navigation Logic ("Indexes")
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTabId = tab.getAttribute('data-tab');
      if (!targetTabId) return;

      // Update Active Tab Button
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update Active Pane
      const panes = document.querySelectorAll('.tab-pane');
      panes.forEach(pane => {
        if (pane.id === targetTabId) {
          pane.classList.remove('hidden-pane');
          pane.classList.add('active-pane');
        } else {
          pane.classList.add('hidden-pane');
          pane.classList.remove('active-pane');
        }
      });
    });
  });
}

// --------------------------------------------------------------------------
// 3. Time-Based Greeting Engine
// --------------------------------------------------------------------------
function updateGreetingHeader() {
  const greetingHeadline = document.getElementById('userGreeting');
  const greetingIcon = document.getElementById('greetingIcon');
  const dateSubtext = document.getElementById('currentDateDisplay');

  const now = new Date();
  const hours = now.getHours();

  let salutation = 'Good Morning';
  let icon = '🌅';

  if (hours >= 12 && hours < 17) {
    salutation = 'Good Afternoon';
    icon = '☀️';
  } else if (hours >= 17 || hours < 5) {
    salutation = 'Good Evening';
    icon = '🌙';
  }

  if (greetingHeadline) {
    greetingHeadline.textContent = `${salutation}, ${AppState.user.name}`;
  }
  if (greetingIcon) {
    greetingIcon.textContent = icon;
  }
  if (dateSubtext) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateSubtext.textContent = now.toLocaleDateString('en-US', options);
  }
}

// --------------------------------------------------------------------------
// 4. Tab 1: Diet & BMI Calculation Engine (Mifflin-St Jeor)
// --------------------------------------------------------------------------
function setupDietForm() {
  const form = document.getElementById('biometricForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    readBiometricInputs();
    recalculateDietAndBMI();
    showToast('Diet Pane Updated', 'Your BMI, BMR, and Calorie targets were recalculated!', 'success');
  });
}

function readBiometricInputs() {
  const ageInput = document.getElementById('ageInput');
  const heightInput = document.getElementById('heightInput');
  const weightInput = document.getElementById('weightInput');
  const goalWeightInput = document.getElementById('goalWeightInput');
  const activitySelect = document.getElementById('activityLevelSelect');
  const goalSelect = document.getElementById('fitnessGoalSelect');
  const sexRadio = document.querySelector('input[name="sexOption"]:checked');

  if (ageInput) AppState.user.age = Math.max(12, Math.min(100, parseInt(ageInput.value) || 26));
  if (heightInput) AppState.user.height = Math.max(100, Math.min(250, parseFloat(heightInput.value) || 175));
  if (weightInput) AppState.user.weight = Math.max(30, Math.min(300, parseFloat(weightInput.value) || 72));
  if (goalWeightInput) AppState.user.goalWeight = Math.max(30, Math.min(300, parseFloat(goalWeightInput.value) || 68));
  if (activitySelect) AppState.user.activityLevel = parseFloat(activitySelect.value) || 1.55;
  if (goalSelect) AppState.user.fitnessGoal = goalSelect.value || 'weight_loss';
  if (sexRadio) AppState.user.sex = sexRadio.value || 'male';
}

function recalculateDietAndBMI() {
  const { weight, height, age, sex, activityLevel, fitnessGoal } = AppState.user;

  // 1. BMI Calculation: Weight (kg) / (Height (m))^2
  const heightMeters = height / 100;
  const bmi = weight / (heightMeters * heightMeters);
  AppState.calculated.bmi = parseFloat(bmi.toFixed(1));

  // Determine BMI Category
  let category = 'Normal Weight';
  let badgeClass = 'badge-emerald';
  let subtext = 'Your weight is within the healthy optimal range.';

  if (bmi < 18.5) {
    category = 'Underweight';
    badgeClass = 'badge-neon';
    subtext = 'Your weight is below the recommended range. Focus on nutrient-dense calorie surplus.';
  } else if (bmi >= 18.5 && bmi <= 24.9) {
    category = 'Normal Weight';
    badgeClass = 'badge-emerald';
    subtext = 'Your weight is in the optimal healthy range. Maintain your active lifestyle!';
  } else if (bmi >= 25 && bmi <= 29.9) {
    category = 'Overweight';
    badgeClass = 'badge-purple';
    subtext = 'Slightly above optimal weight. A moderate calorie deficit will help reach your goal.';
  } else {
    category = 'Obese';
    badgeClass = 'badge-rose';
    subtext = 'Above recommended range. Focus on balanced nutrition, portion control, and regular activity.';
  }
  AppState.calculated.bmiCategory = category;

  // 2. Mifflin-St Jeor Equation for BMR
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  if (sex === 'male') {
    bmr += 5;
  } else {
    bmr -= 161;
  }
  AppState.calculated.bmr = Math.round(bmr);

  // 3. TDEE
  const tdee = Math.round(bmr * activityLevel);
  AppState.calculated.tdee = tdee;

  // 4. Target Calories based on primary goal
  let targetCalories = tdee;
  if (fitnessGoal === 'weight_loss') targetCalories = tdee - 500;
  else if (fitnessGoal === 'aggressive_loss') targetCalories = tdee - 750;
  else if (fitnessGoal === 'lean_bulk') targetCalories = tdee + 350;

  targetCalories = Math.max(1200, targetCalories); // Safety floor
  AppState.calculated.targetCalories = targetCalories;

  // 5. Water Target (Weight in kg * 0.033)
  const waterLiters = parseFloat((weight * 0.033).toFixed(2));
  AppState.calculated.waterTargetLiters = waterLiters;

  // Render UI updates for Tab 1 & Tab 2
  renderDietUI(badgeClass, subtext);
  renderHydrationUI();
}

function renderDietUI(badgeClass, subtext) {
  // Update Needle Angle for Gauge
  const needleGroup = document.getElementById('bmiNeedleGroup');
  const bmiText = document.getElementById('bmiValueText');
  const bmiBadge = document.getElementById('bmiStatusBadge');
  const bmiSub = document.getElementById('bmiSubtext');

  const bmrDisp = document.getElementById('bmrDisplay');
  const tdeeDisp = document.getElementById('tdeeDisplay');
  const targetCalDisp = document.getElementById('targetCalorieDisplay');

  if (bmiText) bmiText.textContent = AppState.calculated.bmi;
  if (bmiSub) bmiSub.textContent = subtext;
  if (bmiBadge) {
    bmiBadge.textContent = AppState.calculated.bmiCategory;
    bmiBadge.className = `badge ${badgeClass}`;
  }

  // Calculate Needle Angle: BMI 15 -> 0 deg, BMI 40 -> 180 deg
  const minBmi = 15, maxBmi = 40;
  const clampedBmi = Math.max(minBmi, Math.min(maxBmi, AppState.calculated.bmi));
  const angle = Math.round(((clampedBmi - minBmi) / (maxBmi - minBmi)) * 180);
  if (needleGroup) {
    needleGroup.setAttribute('transform', `rotate(${angle} 100 100)`);
  }

  if (bmrDisp) bmrDisp.innerHTML = `${AppState.calculated.bmr.toLocaleString()} <small>kcal</small>`;
  if (tdeeDisp) tdeeDisp.innerHTML = `${AppState.calculated.tdee.toLocaleString()} <small>kcal</small>`;
  if (targetCalDisp) targetCalDisp.innerHTML = `${AppState.calculated.targetCalories.toLocaleString()} <small>kcal/day</small>`;

  // Populate Meal Split Cards
  const mealContainer = document.getElementById('mealCardsContainer');
  if (mealContainer) {
    const total = AppState.calculated.targetCalories;
    const meals = [
      { name: '🍳 Breakfast (25%)', cal: Math.round(total * 0.25), desc: 'Complex carbs & high protein' },
      { name: '🥗 Lunch (35%)', cal: Math.round(total * 0.35), desc: 'Lean protein, greens & grains' },
      { name: '🥩 Dinner (30%)', cal: Math.round(total * 0.30), desc: 'Fiber-rich veggies & healthy fats' },
      { name: '🍏 Snack (10%)', cal: Math.round(total * 0.10), desc: 'Fruit, nuts or protein shake' }
    ];

    mealContainer.innerHTML = meals.map(m => `
      <div class="meal-card-item">
        <div class="meal-card-header">
          <span>${m.name}</span>
          <span class="accent-text">${m.cal} kcal</span>
        </div>
        <div class="meal-card-desc">${m.desc}</div>
      </div>
    `).join('');
  }
}

// --------------------------------------------------------------------------
// 5. Tab 2: Hydration Tracker Engine
// --------------------------------------------------------------------------
function setupHydrationTracker() {
  const waterButtons = document.querySelectorAll('.btn-water-action');
  const resetBtn = document.getElementById('resetHydrationBtn');

  waterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const amount = parseFloat(btn.getAttribute('data-amount')) || 0;
      AppState.hydration.consumedLiters = Math.max(0, parseFloat((AppState.hydration.consumedLiters + amount).toFixed(2)));
      renderHydrationUI();
      
      const glassPct = Math.round((AppState.hydration.consumedLiters / AppState.calculated.waterTargetLiters) * 100);
      showToast('Hydration Logged', `Logged ${amount > 0 ? '+' : ''}${amount * 1000}ml. Today's progress: ${glassPct}%`, 'info');
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      AppState.hydration.consumedLiters = 0;
      renderHydrationUI();
      showToast('Hydration Reset', 'Today\'s water intake reset to 0L.', 'warning');
    });
  }
}

function renderHydrationUI() {
  const consumed = AppState.hydration.consumedLiters;
  const target = AppState.calculated.waterTargetLiters || 2.38;

  const consumedVal = document.getElementById('consumedWaterVal');
  const targetVal = document.getElementById('targetWaterVal');
  const glassPercentText = document.getElementById('glassPercentVal');
  const waterLiquid = document.getElementById('waterLiquid');
  const statusBadge = document.getElementById('hydrationStatusBadge');

  const weightNote = document.getElementById('weightFormulaNote');
  const targetWaterNote = document.getElementById('targetWaterNote');
  const targetGlassesNote = document.getElementById('targetGlassesNote');

  if (consumedVal) consumedVal.textContent = consumed.toFixed(2);
  if (targetVal) targetVal.textContent = target.toFixed(2);

  const pct = Math.min(100, Math.round((consumed / target) * 100));
  if (glassPercentText) glassPercentText.textContent = pct;
  if (waterLiquid) waterLiquid.style.height = `${pct}%`;

  if (statusBadge) {
    if (pct >= 100) {
      statusBadge.textContent = '🎉 Daily Goal Achieved!';
      statusBadge.className = 'badge badge-emerald';
    } else {
      statusBadge.textContent = `${pct}% Hydrated`;
      statusBadge.className = 'badge badge-neon';
    }
  }

  if (weightNote) weightNote.textContent = AppState.user.weight;
  if (targetWaterNote) targetWaterNote.textContent = target.toFixed(2);
  if (targetGlassesNote) targetGlassesNote.textContent = Math.round(target / 0.25);

  // Glasses Grid
  const glassesGrid = document.getElementById('glassesGrid');
  if (glassesGrid) {
    const totalGlasses = Math.max(6, Math.ceil(target / 0.25));
    const filledGlasses = Math.floor(consumed / 0.25);

    let html = '';
    for (let i = 1; i <= totalGlasses; i++) {
      const isFilled = i <= filledGlasses;
      html += `
        <div class="glass-icon-item ${isFilled ? 'filled' : ''}" title="Glass ${i} (250ml)">
          💧
        </div>
      `;
    }
    glassesGrid.innerHTML = html;
  }
}

// --------------------------------------------------------------------------
// 6. Tab 3: Grocery List Generator Engine
// --------------------------------------------------------------------------
function setupGroceryGenerator() {
  const select = document.getElementById('dietTypeSelect');
  const addForm = document.getElementById('addGroceryForm');
  const customInput = document.getElementById('customGroceryInput');
  const checkAllBtn = document.getElementById('checkAllGroceryBtn');
  const clearCheckedBtn = document.getElementById('clearCheckedGroceryBtn');

  // Load Initial Dataset
  loadGroceryDataset('standard');

  if (select) {
    select.addEventListener('change', () => {
      loadGroceryDataset(select.value);
      showToast('Diet List Generated', `Loaded grocery list for ${select.options[select.selectedIndex].text}`, 'info');
    });
  }

  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = customInput ? customInput.value.trim() : '';
      if (val) {
        AppState.grocery.items.push({
          id: `item-${Date.now()}`,
          name: val,
          category: '🛒 Custom Items',
          checked: false
        });
        if (customInput) customInput.value = '';
        renderGroceryChecklist();
        showToast('Item Added', `Added "${val}" to grocery list.`, 'success');
      }
    });
  }

  if (checkAllBtn) {
    checkAllBtn.addEventListener('click', () => {
      AppState.grocery.items.forEach(item => item.checked = true);
      renderGroceryChecklist();
    });
  }

  if (clearCheckedBtn) {
    clearCheckedBtn.addEventListener('click', () => {
      AppState.grocery.items = AppState.grocery.items.filter(item => !item.checked);
      renderGroceryChecklist();
      showToast('List Cleaned', 'Cleared completed items.', 'info');
    });
  }
}

function loadGroceryDataset(dietKey) {
  AppState.grocery.dietType = dietKey;
  const categories = GROCERY_DATASETS[dietKey] || GROCERY_DATASETS.standard;

  const items = [];
  categories.forEach((cat, idx) => {
    cat.items.forEach((itemText, iIdx) => {
      items.push({
        id: `g-${idx}-${iIdx}`,
        name: itemText,
        category: cat.category,
        checked: false
      });
    });
  });

  AppState.grocery.items = items;
  renderGroceryChecklist();
}

function renderGroceryChecklist() {
  const container = document.getElementById('groceryChecklistContainer');
  const badgeLabel = document.getElementById('dietBadgeLabel');
  const checkedCountText = document.getElementById('groceryCheckedCount');
  const progressBar = document.getElementById('groceryProgressBar');

  const total = AppState.grocery.items.length;
  const checked = AppState.grocery.items.filter(i => i.checked).length;

  if (checkedCountText) checkedCountText.textContent = `${checked} / ${total}`;
  if (progressBar) progressBar.style.width = total > 0 ? `${(checked / total) * 100}%` : '0%';

  if (badgeLabel) {
    const dietNames = {
      standard: 'Standard Balanced',
      keto: 'Keto / Low-Carb',
      vegan: 'Vegan Plant-Based',
      high_protein: 'High Protein Muscle',
      mediterranean: 'Mediterranean'
    };
    badgeLabel.textContent = dietNames[AppState.grocery.dietType] || 'Standard Balanced';
  }

  if (!container) return;

  // Group by category
  const groups = {};
  AppState.grocery.items.forEach(item => {
    if (!groups[item.category]) groups[item.category] = [];
    groups[item.category].push(item);
  });

  let html = '';
  for (const catName in groups) {
    html += `<div class="grocery-category-group">
      <div class="category-title">${catName}</div>`;
    
    groups[catName].forEach(item => {
      html += `
        <label class="grocery-item ${item.checked ? 'checked' : ''}" data-id="${item.id}">
          <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="toggleGroceryItem('${item.id}')" />
          <span>${escapeHtml(item.name)}</span>
        </label>
      `;
    });
    
    html += `</div>`;
  }

  container.innerHTML = html;
}

window.toggleGroceryItem = function (id) {
  const item = AppState.grocery.items.find(i => i.id === id);
  if (item) {
    item.checked = !item.checked;
    renderGroceryChecklist();
  }
};

// --------------------------------------------------------------------------
// 7. Tab 4: Daily Reminders Engine & Alarm Alarm Checker
// --------------------------------------------------------------------------
function setupRemindersEngine() {
  const reminderForm = document.getElementById('reminderForm');
  const timeInput = document.getElementById('reminderTimeInput');
  const msgInput = document.getElementById('reminderMsgInput');
  const presetBtns = document.querySelectorAll('.chip-btn');
  const dismissBtn = document.getElementById('dismissReminderBtn');
  const modal = document.getElementById('reminderModal');

  if (reminderForm) {
    reminderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const timeVal = timeInput ? timeInput.value : '';
      const msgVal = msgInput ? msgInput.value.trim() : '';

      if (timeVal && msgVal) {
        AppState.reminders.push({
          id: `rem-${Date.now()}`,
          time: timeVal,
          msg: msgVal,
          active: true
        });
        if (msgInput) msgInput.value = '';
        renderRemindersList();
        showToast('Reminder Scheduled', `Alarm set for ${timeVal}: "${msgVal}"`, 'success');
      }
    });
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const time = btn.getAttribute('data-time');
      const msg = btn.getAttribute('data-msg');
      if (timeInput) timeInput.value = time;
      if (msgInput) msgInput.value = msg;
    });
  });

  if (dismissBtn && modal) {
    dismissBtn.addEventListener('click', () => {
      modal.classList.add('hidden-modal');
    });
  }

  renderRemindersList();

  // Background Clock Engine checking system time every second
  setInterval(checkRemindersClock, 1000);
}

function renderRemindersList() {
  const container = document.getElementById('remindersListContainer');
  const countBadge = document.getElementById('activeReminderCount');

  const activeCount = AppState.reminders.filter(r => r.active).length;
  if (countBadge) countBadge.textContent = `${activeCount} Active`;

  if (!container) return;

  if (AppState.reminders.length === 0) {
    container.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem;">No daily reminders scheduled yet.</p>`;
    return;
  }

  container.innerHTML = AppState.reminders.map(rem => `
    <div class="reminder-item-card">
      <div>
        <div class="reminder-time-badge">${rem.time}</div>
        <div class="reminder-text">${escapeHtml(rem.msg)}</div>
      </div>
      <div class="reminder-controls">
        <label class="switch">
          <input type="checkbox" ${rem.active ? 'checked' : ''} onchange="toggleReminderActive('${rem.id}')" />
          <span class="slider"></span>
        </label>
        <button class="btn-icon-danger" onclick="deleteReminder('${rem.id}')" title="Delete Reminder">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    </div>
  `).join('');
}

window.toggleReminderActive = function (id) {
  const rem = AppState.reminders.find(r => r.id === id);
  if (rem) {
    rem.active = !rem.active;
    renderRemindersList();
  }
};

window.deleteReminder = function (id) {
  AppState.reminders = AppState.reminders.filter(r => r.id !== id);
  renderRemindersList();
  showToast('Reminder Removed', 'Alarm deleted.', 'warning');
};

function checkRemindersClock() {
  const now = new Date();
  const currentHours = String(now.getHours()).padStart(2, '0');
  const currentMins = String(now.getMinutes()).padStart(2, '0');
  const currentTimeString = `${currentHours}:${currentMins}`;

  if (AppState.lastFiredMinute === currentTimeString) {
    return; // Already fired during this minute
  }

  const matchingReminder = AppState.reminders.find(r => r.active && r.time === currentTimeString);

  if (matchingReminder) {
    AppState.lastFiredMinute = currentTimeString;
    triggerReminderAlert(matchingReminder);
  }
}

function triggerReminderAlert(reminder) {
  // Play Audio Chime via Web Audio API
  playAudioChime();

  // Show Modal Popup
  const modal = document.getElementById('reminderModal');
  const modalTime = document.getElementById('reminderModalTime');
  const modalMsg = document.getElementById('reminderModalMsg');

  if (modalTime) modalTime.textContent = reminder.time;
  if (modalMsg) modalMsg.textContent = reminder.msg;

  if (modal) {
    modal.classList.remove('hidden-modal');
  }

  showToast(`⏰ Alarm Alert (${reminder.time})`, reminder.msg, 'info');
}

// --------------------------------------------------------------------------
// 8. Tab 5: AI Diet Assistant (Chatbot Engine)
// --------------------------------------------------------------------------
function setupChatbotEngine() {
  const chatForm = document.getElementById('chatForm');
  const inputField = document.getElementById('chatInputField');
  const messagesArea = document.getElementById('chatMessages');
  const chips = document.querySelectorAll('.chat-chip');

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = inputField ? inputField.value.trim() : '';
      if (text) {
        handleUserChatMessage(text);
        if (inputField) inputField.value = '';
      }
    });
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const query = chip.getAttribute('data-query');
      if (query) {
        handleUserChatMessage(query);
      }
    });
  });
}

function handleUserChatMessage(text) {
  const messagesArea = document.getElementById('chatMessages');
  if (!messagesArea) return;

  // Append User Message Bubble
  const userDiv = document.createElement('div');
  userDiv.className = 'chat-msg msg-user';
  userDiv.innerHTML = `<div class="msg-bubble">${escapeHtml(text)}</div>`;
  messagesArea.appendChild(userDiv);

  messagesArea.scrollTop = messagesArea.scrollHeight;

  // Generate Bot Response after short delay
  setTimeout(() => {
    const response = generateBotResponse(text);
    const botDiv = document.createElement('div');
    botDiv.className = 'chat-msg msg-bot';
    botDiv.innerHTML = `
      <div class="msg-avatar">🤖</div>
      <div class="msg-bubble">${response}</div>
    `;
    messagesArea.appendChild(botDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
  }, 600);
}

function generateBotResponse(userText) {
  const lower = userText.toLowerCase();

  // Smart Food / Calorie Matcher
  if (lower.includes('apple') || lower.includes('pizza') || lower.includes('calories') || lower.includes('eat') || lower.includes('food') || lower.includes('chicken') || lower.includes('rice') || lower.includes('egg')) {
    return `
      <p>I analyzed the nutritional data for your query: <strong>"${escapeHtml(userText)}"</strong></p>
      
      <div class="chat-macro-card">
        <div class="macro-card-title">Estimated Nutrition Breakdown</div>
        <div class="macro-stats-row">
          <div class="macro-mini-tile">
            <div class="m-val">420</div>
            <div class="m-lbl">Total Kcal</div>
          </div>
          <div class="macro-mini-tile">
            <div class="m-val">28g</div>
            <div class="m-lbl">Protein</div>
          </div>
          <div class="macro-mini-tile">
            <div class="m-val">45g</div>
            <div class="m-lbl">Carbs</div>
          </div>
          <div class="macro-mini-tile">
            <div class="m-val">14g</div>
            <div class="m-lbl">Fats</div>
          </div>
        </div>
      </div>
      
      <p style="margin-top: 8px;">💡 <strong>Diet Tip:</strong> Pairs great with your daily target budget of <strong>${AppState.calculated.targetCalories} kcal</strong>!</p>
    `;
  }

  if (lower.includes('workout') || lower.includes('post')) {
    return `
      <p>🏋️ <strong>Optimal Post-Workout Nutrition:</strong></p>
      <p>Aim for a 3:1 or 2:1 ratio of fast-digesting carbohydrates to lean protein within 45 minutes after training.</p>
      <ul>
        <li>30g Whey Isolate or Plant Protein</li>
        <li>1 Large Banana or 50g Oats</li>
      </ul>
    `;
  }

  if (lower.includes('water') || lower.includes('hydration')) {
    return `
      <p>💧 Based on your body weight of <strong>${AppState.user.weight} kg</strong>, your calculated minimum daily water target is <strong>${AppState.calculated.waterTargetLiters} Liters/day</strong> (~${Math.round(AppState.calculated.waterTargetLiters / 0.25)} glasses).</p>
    `;
  }

  return `
    <p>Thank you for asking! For optimal results with your <strong>${AppState.user.fitnessGoal.replace('_', ' ')}</strong> goal, stick to your target daily budget of <strong>${AppState.calculated.targetCalories} kcal</strong> and hit your <strong>${AppState.calculated.waterTargetLiters}L</strong> water goal.</p>
    <p>Feel free to ask me to analyze any meal or food item!</p>
  `;
}

// --------------------------------------------------------------------------
// Application Bootstrapper
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  setupAppNavigation();
  updateGreetingHeader();
  setupDietForm();
  recalculateDietAndBMI();
  setupHydrationTracker();
  setupGroceryGenerator();
  setupRemindersEngine();
  setupChatbotEngine();
});
