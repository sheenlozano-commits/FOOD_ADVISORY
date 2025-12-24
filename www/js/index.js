// ====== FIREBASE INTEGRATION START ======

// Firebase Configuration - USE YOUR PROJECT'S CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyB0Vnnrv9mYnvZZjDuMU3mgvYJf_9ElIKk", // ✅ YOUR REAL API KEY
    authDomain: "food-1f119.firebaseapp.com", // ✅ YOUR PROJECT
    projectId: "food-1f119", // ✅ YOUR PROJECT ID
    storageBucket: "food-1f119.firebasestorage.app", // ✅ YOUR STORAGE
    messagingSenderId: "784686418848", // ✅ YOUR SENDER ID
    appId: "1:784686418848:android:721a3914040188a68372c5" // ✅ YOUR APP ID
};

// Firebase variables
let firebaseApp = null;
let firestoreDb = null;
let firebaseAuth = null;
let analytics = null;
let currentFirebaseUser = null;
let firebaseInitialized = false;

// Initialize Firebase
function initializeFirebase() {
    console.log("🔄 Initializing Firebase...");
    
    // Check if Firebase SDK is loaded
    if (typeof firebase === 'undefined') {
        console.error("❌ Firebase SDK not loaded!");
        console.log("Running in offline mode");
        return false;
    }
    
    try {
        // Initialize Firebase app
        if (!firebase.apps.length) {
            firebaseApp = firebase.initializeApp(firebaseConfig);
            console.log("✅ Firebase app initialized");
        } else {
            firebaseApp = firebase.app();
            console.log("✅ Firebase app already exists");
        }
        
        // Initialize Firestore
        firestoreDb = firebase.firestore();
        console.log("✅ Firestore initialized");
        
        // Initialize Auth
        firebaseAuth = firebase.auth();
        console.log("✅ Auth initialized");
        
        // Try to initialize Analytics
        try {
            analytics = firebase.analytics();
            console.log("✅ Analytics initialized");
        } catch (e) {
            console.log("ℹ️ Analytics not available");
        }
        
        // Set up auth state listener
        firebaseAuth.onAuthStateChanged((user) => {
            currentFirebaseUser = user;
            if (user) {
                console.log("✅ User signed in:", user.email || "Anonymous");
                updateUserUI(user);
            } else {
                console.log("ℹ️ No user signed in");
                // Sign in anonymously for testing
                signInAnonymously();
            }
        });
        
        // Test Firestore connection
        testFirestoreConnection();
        
        firebaseInitialized = true;
        console.log("🎉 Firebase initialization COMPLETE");
        return true;
        
    } catch (error) {
        console.error("❌ Firebase initialization error:", error);
        return false;
    }
}

// Test Firestore connection
function testFirestoreConnection() {
    if (!firestoreDb) {
        console.error("❌ Firestore not initialized");
        return;
    }
    
    console.log("🔄 Testing Firestore connection...");
    
    // Try to write a test document
    firestoreDb.collection('testConnection').add({
        test: "Connection test",
        timestamp: new Date().toISOString(),
        app: "NutriAI"
    })
    .then((docRef) => {
        console.log("✅ Firestore connection SUCCESS! Document ID:", docRef.id);
        console.log("📊 Go check Firebase Console → Firestore Database");
        
        // Clean up test document
        setTimeout(() => {
            docRef.delete().then(() => {
                console.log("🧹 Test document cleaned up");
            });
        }, 5000);
    })
    .catch((error) => {
        console.error("❌ Firestore connection FAILED:", error.code, error.message);
        
        if (error.code === 'permission-denied') {
            console.log("🔒 Solution: Update Firestore rules to:");
            console.log(`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
            `);
        } else if (error.code === 'failed-precondition') {
            console.log("❌ Firestore not enabled!");
            console.log("Go to Firebase Console → Firestore Database → Create database");
        }
    });
}

// Sign in anonymously
function signInAnonymously() {
    if (!firebaseAuth) return;
    
    firebaseAuth.signInAnonymously()
        .then((userCredential) => {
            console.log("✅ Signed in anonymously:", userCredential.user.uid);
            currentFirebaseUser = userCredential.user;
        })
        .catch((error) => {
            console.error("❌ Anonymous sign-in failed:", error);
        });
}

// Save meal analysis to Firebase
function saveMealToFirebase(totals, recommendations, score) {
    console.log("💾 === DEBUG: Starting save process ===");
    console.log("1. Firestore exists?", !!firestoreDb);
    console.log("2. Firebase SDK loaded?", typeof firebase !== 'undefined');
    console.log("3. Firebase version:", firebase.SDK_VERSION);
    console.log("4. Firebase app:", firebaseApp);
    
    if (!firestoreDb) {
        console.error("❌ CRITICAL: firestoreDb is NULL!");
        console.trace("Check Firebase initialization");
        saveToLocalStorage(totals, recommendations, score);
        return Promise.resolve(null);
    }
    
    // ... rest of your existing code continues unchanged
    
    // Create user ID (anonymous if no user)
    const userId = currentFirebaseUser ? currentFirebaseUser.uid : "anonymous_" + Date.now();
    const userEmail = currentFirebaseUser ? (currentFirebaseUser.email || "anonymous") : "anonymous";
    
    const mealData = {
        userId: userId,
        userEmail: userEmail,
        timestamp: new Date().toISOString(),
        timestampReadable: new Date().toLocaleString(),
        totals: {
            calories: parseFloat(totals.calories.toFixed(1)),
            protein: parseFloat(totals.protein.toFixed(1)),
            carbs: parseFloat(totals.carbs.toFixed(1)),
            fats: parseFloat(totals.fats.toFixed(1)),
            fiber: parseFloat(totals.fiber.toFixed(1)),
            sugar: parseFloat(totals.sugar.toFixed(1)),
            sodium: parseFloat(totals.sodium.toFixed(1))
        },
        recommendations: recommendations.map(rec => ({
            type: rec.type,
            message: rec.message,
            severity: rec.severity
        })),
        score: score,
        foodCount: selectedFoods.length,
        selectedFoods: selectedFoods.map(food => ({
            id: food.id,
            name: food.name,
            servings: food.servings,
            calories: food.calories,
            protein: food.protein
        })),
        userProfile: getUserProfile()
    };
    
    console.log("📦 Meal data prepared:", mealData);
    
    // Save to Firestore
    return firestoreDb.collection('mealAnalyses').add(mealData)
        .then((docRef) => {
            console.log("✅✅✅ Meal analysis SAVED to Firestore! ID:", docRef.id);
            console.log("📊 View in Firebase Console:");
            console.log("1. Go to: https://console.firebase.google.com/");
            console.log("2. Select project 'food-1f119'");
            console.log("3. Go to Firestore Database");
            console.log("4. Look for collection 'mealAnalyses'");
            
            showNotification("✅ Analysis saved to cloud!");
            
            return docRef.id;
        })
        .catch((error) => {
            console.error("❌ Error saving to Firebase:", error.code, error.message);
            
            // Common errors and solutions
            if (error.code === 'permission-denied') {
                console.log("🔒 PERMISSION DENIED - Update Firestore rules");
                console.log("Temporarily set rules to allow all reads/writes");
            }
            
            // Fallback to localStorage
            saveToLocalStorage(totals, recommendations, score);
            return null;
        });
}

// Local storage fallback
function saveToLocalStorage(totals, recommendations, score) {
    try {
        const mealData = {
            timestamp: new Date().toISOString(),
            totals: totals,
            score: score,
            recommendations: recommendations,
            selectedFoods: selectedFoods,
            localSave: true
        };
        
        let meals = JSON.parse(localStorage.getItem('nutriai_meals') || '[]');
        meals.push(mealData);
        localStorage.setItem('nutriai_meals', JSON.stringify(meals));
        
        console.log("💾 Meal analysis saved to localStorage");
        console.log("📋 Local meals count:", meals.length);
        
        showNotification("📱 Analysis saved locally!");
        
    } catch (error) {
        console.error("❌ Error saving to localStorage:", error);
    }
}

// User authentication functions
function signInWithEmail(email, password) {
    if (!firebaseAuth) {
        console.error("Firebase Auth not initialized");
        return Promise.reject("Firebase not initialized");
    }
    
    return firebaseAuth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            console.log("User signed in:", userCredential.user.email);
            return userCredential.user;
        })
        .catch((error) => {
            console.error("Sign in error:", error);
            throw error;
        });
}

function signUpWithEmail(email, password) {
    if (!firebaseAuth) {
        console.error("Firebase Auth not initialized");
        return Promise.reject("Firebase not initialized");
    }
    
    return firebaseAuth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            console.log("User created:", userCredential.user.email);
            return userCredential.user;
        })
        .catch((error) => {
            console.error("Sign up error:", error);
            throw error;
        });
}

function signOutUser() {
    if (!firebaseAuth) {
        console.error("Firebase Auth not initialized");
        return Promise.reject("Firebase not initialized");
    }
    
    return firebaseAuth.signOut()
        .then(() => {
            console.log("User signed out");
            currentFirebaseUser = null;
        })
        .catch((error) => {
            console.error("Sign out error:", error);
            throw error;
        });
}

// Update UI for user
function updateUserUI(user) {
    const userBadge = document.querySelector('.user-badge');
    if (userBadge && user) {
        const displayName = user.email || (user.isAnonymous ? "Guest User" : "User");
        userBadge.innerHTML = `
            <i class="fas fa-user-check"></i>
            <span>${displayName}</span>
        `;
    }
}

// Show notification
function showNotification(message) {
    // Create a simple notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease;
        font-weight: bold;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS for notifications
if (!document.querySelector('#notification-styles')) {
    const notificationStyles = document.createElement('style');
    notificationStyles.id = 'notification-styles';
    notificationStyles.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(notificationStyles);
}

// ====== FIREBASE INTEGRATION END ======

// Food Database
const foodDatabase = [
    {
        id: 1,
        name: "Apple",
        category: "fruit",
        icon: "fas fa-apple-alt",
        calories: 95,
        protein: 0.5,
        carbs: 25,
        fats: 0.3,
        fiber: 4.4,
        sugar: 19,
        sodium: 2
    },
    {
        id: 2,
        name: "Banana",
        category: "fruit",
        icon: "fas fa-lemon",
        calories: 105,
        protein: 1.3,
        carbs: 27,
        fats: 0.4,
        fiber: 3.1,
        sugar: 14,
        sodium: 1
    },
    {
        id: 3,
        name: "Chicken Breast",
        category: "protein",
        icon: "fas fa-drumstick-bite",
        calories: 165,
        protein: 31,
        carbs: 0,
        fats: 3.6,
        fiber: 0,
        sugar: 0,
        sodium: 74
    },
    {
        id: 4,
        name: "Salmon",
        category: "protein",
        icon: "fas fa-fish",
        calories: 206,
        protein: 22,
        carbs: 0,
        fats: 13,
        fiber: 0,
        sugar: 0,
        sodium: 59
    },
    {
        id: 5,
        name: "Broccoli",
        category: "vegetable",
        icon: "fas fa-seedling",
        calories: 55,
        protein: 3.7,
        carbs: 11,
        fats: 0.6,
        fiber: 5.1,
        sugar: 2.2,
        sodium: 33
    },
    {
        id: 6,
        name: "Brown Rice",
        category: "grain",
        icon: "fas fa-bread-slice",
        calories: 216,
        protein: 5,
        carbs: 45,
        fats: 1.8,
        fiber: 3.5,
        sugar: 0.7,
        sodium: 10
    },
    {
        id: 7,
        name: "Eggs",
        category: "protein",
        icon: "fas fa-egg",
        calories: 155,
        protein: 13,
        carbs: 1.1,
        fats: 11,
        fiber: 0,
        sugar: 1.1,
        sodium: 124
    },
    {
        id: 8,
        name: "Greek Yogurt",
        category: "dairy",
        icon: "fas fa-blender",
        calories: 100,
        protein: 10,
        carbs: 6,
        fats: 5,
        fiber: 0,
        sugar: 6,
        sodium: 36
    },
    {
        id: 9,
        name: "Avocado",
        category: "fruit",
        icon: "fas fa-lemon",
        calories: 240,
        protein: 3,
        carbs: 13,
        fats: 22,
        fiber: 10,
        sugar: 1,
        sodium: 11
    },
    {
        id: 10,
        name: "Spinach",
        category: "vegetable",
        icon: "fas fa-leaf",
        calories: 23,
        protein: 2.9,
        carbs: 3.6,
        fats: 0.4,
        fiber: 2.2,
        sugar: 0.4,
        sodium: 79
    }
];

// Expert System Rules
const expertRules = [
    {
        id: 1,
        type: "high-sugar",
        condition: (totals) => totals.sugar > 50,
        message: "High Sugar Alert",
        description: "Your meal contains high sugar content.",
        suggestion: "Consider reducing sugary foods and adding more fiber-rich foods.",
        severity: "warning"
    },
    {
        id: 2,
        type: "low-fiber",
        condition: (totals) => totals.fiber < 10,
        message: "Low Fiber Intake",
        description: "Your meal is low in dietary fiber.",
        suggestion: "Add vegetables, fruits, or whole grains to increase fiber.",
        severity: "info"
    },
    {
        id: 3,
        type: "high-sodium",
        condition: (totals) => totals.sodium > 1500,
        message: "High Sodium Warning",
        description: "This meal exceeds recommended sodium limits.",
        suggestion: "Reduce salt and processed foods. Use herbs for seasoning.",
        severity: "warning"
    },
    {
        id: 4,
        type: "excellent-protein",
        condition: (totals) => totals.protein >= 30,
        message: "Excellent Protein",
        description: "Great protein content for muscle maintenance.",
        suggestion: "Keep up the good work with protein-rich foods!",
        severity: "success"
    },
    {
        id: 5,
        type: "balanced-meal",
        condition: (totals) => totals.protein >= 20 && totals.fiber >= 10 && totals.sugar <= 30,
        message: "Well Balanced Meal",
        description: "This meal has excellent nutritional balance.",
        suggestion: "Perfect! This is a great example of a balanced meal.",
        severity: "success"
    },
    {
        id: 6,
        type: "high-fat",
        condition: (totals) => totals.fats > 40,
        message: "High Fat Content",
        description: "The meal contains significant fat content.",
        suggestion: "Consider leaner protein sources and reduce added fats.",
        severity: "warning"
    },
    {
        id: 7,
        type: "low-calorie",
        condition: (totals) => totals.calories < 300,
        message: "Low Calorie Meal",
        description: "This is a light meal.",
        suggestion: "Add some healthy snacks if this is a main meal.",
        severity: "info"
    }
];

// State Management
let selectedFoods = [];
let currentCategory = 'all';

// DOM Elements
const foodGrid = document.getElementById('foodGrid');
const selectedFoodsList = document.getElementById('selectedFoodsList');
const foodSearch = document.getElementById('foodSearch');
const categoryButtons = document.querySelectorAll('.cat-btn');
const clearAllBtn = document.getElementById('clearAllBtn');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsSection = document.getElementById('resultsSection');
const scoreProgress = document.getElementById('scoreProgress');
const scoreText = document.getElementById('scoreText');
const scoreDescription = document.getElementById('scoreDescription');
const scoreCategory = document.getElementById('scoreCategory');
const mealSummary = document.getElementById('mealSummary');
const nutrientGrid = document.getElementById('nutrientGrid');
const recommendationsList = document.getElementById('recommendationsList');

// Initialize the application - MODIFIED TO INCLUDE FIREBASE
function init() {
    // Initialize Firebase
    initializeFirebase();
    
    // Your original initialization
    renderFoodGrid();
    setupEventListeners();
    updateSelectedFoodsList();
}

// MODIFIED analyzeMeal function to save to Firebase
function analyzeMeal() {
    if (selectedFoods.length === 0) {
        alert('Please add foods to your meal first!');
        return;
    }
    
    const totals = calculateTotals();
    const userProfile = getUserProfile();
    const recommendations = getExpertRecommendations(totals);
    const score = calculateNutritionScore(totals, recommendations);
    
    // Your original display code
    displayResults(totals, recommendations, score);
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
    
    // NEW: Save to Firebase
    saveMealToFirebase(totals, recommendations, score);
}

// Render food grid based on category and search
function renderFoodGrid() {
    foodGrid.innerHTML = '';
    
    let filteredFoods = foodDatabase;
    
    // Filter by category
    if (currentCategory !== 'all') {
        filteredFoods = filteredFoods.filter(food => food.category === currentCategory);
    }
    
    // Filter by search
    const searchTerm = foodSearch.value.toLowerCase();
    if (searchTerm) {
        filteredFoods = filteredFoods.filter(food => 
            food.name.toLowerCase().includes(searchTerm)
        );
    }
    
    // Render food cards
    filteredFoods.forEach(food => {
        const foodCard = document.createElement('div');
        foodCard.className = `food-card ${food.category}`;
        foodCard.innerHTML = `
            <div class="food-icon">
                <i class="${food.icon}"></i>
            </div>
            <h4>${food.name}</h4>
            <div class="food-nutrition">
                <span><i class="fas fa-fire"></i> ${food.calories} cal</span>
                <span><i class="fas fa-dumbbell"></i> ${food.protein}g</span>
            </div>
            <button class="add-food-btn" onclick="addFood(${food.id})">
                <i class="fas fa-plus"></i> Add to Meal
            </button>
        `;
        foodGrid.appendChild(foodCard);
    });
}

// Add food to selected list
function addFood(foodId) {
    const food = foodDatabase.find(f => f.id === foodId);
    const existingFood = selectedFoods.find(f => f.id === foodId);
    
    if (existingFood) {
        existingFood.servings += 1;
    } else {
        selectedFoods.push({
            ...food,
            servings: 1
        });
    }
    
    updateSelectedFoodsList();
}

// Remove food from selected list
function removeFood(foodId) {
    selectedFoods = selectedFoods.filter(food => food.id !== foodId);
    updateSelectedFoodsList();
}

// Update servings count
function updateServings(foodId, change) {
    const food = selectedFoods.find(f => f.id === foodId);
    if (food) {
        food.servings += change;
        if (food.servings < 1) {
            removeFood(foodId);
        } else {
            updateSelectedFoodsList();
        }
    }
}

// Update selected foods list UI
function updateSelectedFoodsList() {
    selectedFoodsList.innerHTML = '';
    
    if (selectedFoods.length === 0) {
        selectedFoodsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-utensils"></i>
                <p>No foods selected yet. Add foods from above to begin analysis.</p>
            </div>
        `;
        return;
    }
    
    selectedFoods.forEach(food => {
        const foodItem = document.createElement('div');
        foodItem.className = 'selected-food-item';
        foodItem.innerHTML = `
            <div class="food-item-info">
                <i class="${food.icon}"></i>
                <div class="food-item-details">
                    <h4>${food.name}</h4>
                    <p class="calories">${food.calories * food.servings} calories</p>
                </div>
            </div>
            <div class="food-item-controls">
                <div class="servings-control">
                    <button class="servings-btn" onclick="updateServings(${food.id}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="servings-count">${food.servings} serving${food.servings > 1 ? 's' : ''}</span>
                    <button class="servings-btn" onclick="updateServings(${food.id}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <button class="remove-food" onclick="removeFood(${food.id})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        selectedFoodsList.appendChild(foodItem);
    });
}

// Calculate total nutrition
function calculateTotals() {
    return selectedFoods.reduce((totals, food) => ({
        calories: totals.calories + (food.calories * food.servings),
        protein: totals.protein + (food.protein * food.servings),
        carbs: totals.carbs + (food.carbs * food.servings),
        fats: totals.fats + (food.fats * food.servings),
        fiber: totals.fiber + (food.fiber * food.servings),
        sugar: totals.sugar + (food.sugar * food.servings),
        sodium: totals.sodium + (food.sodium * food.servings)
    }), {
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0
    });
}

// Get user profile from inputs
function getUserProfile() {
    return {
        age: parseInt(document.getElementById('age').value),
        weight: parseInt(document.getElementById('weight').value),
        height: parseInt(document.getElementById('height').value),
        activity: document.getElementById('activity').value,
        goal: document.getElementById('goal').value,
        diet: document.getElementById('diet').value
    };
}

// Get expert recommendations
function getExpertRecommendations(totals) {
    return expertRules.filter(rule => rule.condition(totals));
}

// Calculate nutrition score (0-100)
function calculateNutritionScore(totals, recommendations) {
    let score = 100;
    
    // Base deductions
    if (totals.sugar > 50) score -= 20;
    if (totals.fiber < 10) score -= 15;
    if (totals.sodium > 1500) score -= 20;
    if (totals.fats > 40) score -= 10;
    
    // Bonuses
    if (totals.protein >= 30) score += 10;
    if (totals.fiber >= 15) score += 10;
    
    // Ensure score is within bounds
    return Math.max(0, Math.min(100, Math.round(score)));
}

// Display results
function displayResults(totals, recommendations, score) {
    // Update score
    const circumference = 339;
    const offset = circumference - (score / 100) * circumference;
    scoreProgress.style.strokeDashoffset = offset;
    scoreText.textContent = score;
    
    // Update score description
    if (score >= 90) {
        scoreDescription.textContent = "Excellent! Your meal is very well balanced.";
        scoreCategory.textContent = "Excellent";
        scoreCategory.style.background = "#51cf66";
    } else if (score >= 70) {
        scoreDescription.textContent = "Good! Your meal is fairly balanced.";
        scoreCategory.textContent = "Good";
        scoreCategory.style.background = "#339af0";
    } else if (score >= 50) {
        scoreDescription.textContent = "Average. There's room for improvement.";
        scoreCategory.textContent = "Average";
        scoreCategory.style.background = "#ff922b";
    } else {
        scoreDescription.textContent = "Needs improvement. Consider the recommendations below.";
        scoreCategory.textContent = "Poor";
        scoreCategory.style.background = "#ff6b6b";
    }
    
    // Update meal summary
    mealSummary.innerHTML = `
        <div class="summary-item">
            <span>Total Calories</span>
            <strong>${totals.calories}</strong>
        </div>
        <div class="summary-item">
            <span>Food Items</span>
            <strong>${selectedFoods.length}</strong>
        </div>
        <div class="summary-item">
            <span>Total Servings</span>
            <strong>${selectedFoods.reduce((sum, food) => sum + food.servings, 0)}</strong>
        </div>
        <div class="summary-item">
            <span>Meal Type</span>
            <strong>${getMealType(totals.calories)}</strong>
        </div>
    `;
    
    // Update nutrient grid
    nutrientGrid.innerHTML = `
        <div class="nutrient-card">
            <i class="fas fa-dumbbell"></i>
            <h4>Protein</h4>
            <div class="nutrient-value">${totals.protein.toFixed(1)}g</div>
            <div class="nutrient-goal">Goal: 50g</div>
        </div>
        <div class="nutrient-card">
            <i class="fas fa-bread-slice"></i>
            <h4>Carbs</h4>
            <div class="nutrient-value">${totals.carbs.toFixed(1)}g</div>
            <div class="nutrient-goal">Goal: 300g</div>
        </div>
        <div class="nutrient-card">
            <i class="fas fa-oil-can"></i>
            <h4>Fats</h4>
            <div class="nutrient-value">${totals.fats.toFixed(1)}g</div>
            <div class="nutrient-goal">Goal: 65g</div>
        </div>
        <div class="nutrient-card">
            <i class="fas fa-wheat"></i>
            <h4>Fiber</h4>
            <div class="nutrient-value">${totals.fiber.toFixed(1)}g</div>
            <div class="nutrient-goal">Goal: 25g</div>
        </div>
        <div class="nutrient-card">
            <i class="fas fa-candy-cane"></i>
            <h4>Sugar</h4>
            <div class="nutrient-value">${totals.sugar.toFixed(1)}g</div>
            <div class="nutrient-goal">Max: 36g</div>
        </div>
        <div class="nutrient-card">
            <i class="fas fa-mortar-pestle"></i>
            <h4>Sodium</h4>
            <div class="nutrient-value">${totals.sodium}mg</div>
            <div class="nutrient-goal">Max: 2300mg</div>
        </div>
    `;
    
    // Update recommendations
    recommendationsList.innerHTML = '';
    
    if (recommendations.length === 0) {
        recommendationsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <p>No specific recommendations. Your meal looks great!</p>
            </div>
        `;
    } else {
        recommendations.forEach(rec => {
            const recommendation = document.createElement('div');
            recommendation.className = `recommendation-card ${rec.severity}`;
            recommendation.innerHTML = `
                <div class="recommendation-icon">
                    <i class="fas fa-${getRecommendationIcon(rec.severity)}"></i>
                </div>
                <div class="recommendation-content">
                    <h4>${rec.message}</h4>
                    <p>${rec.description}</p>
                    <p><strong>Suggestion:</strong> ${rec.suggestion}</p>
                </div>
            `;
            recommendationsList.appendChild(recommendation);
        });
    }
}

// Helper functions
function getMealType(calories) {
    if (calories < 300) return 'Snack';
    if (calories < 500) return 'Breakfast';
    if (calories < 800) return 'Lunch';
    return 'Dinner';
}

function getRecommendationIcon(severity) {
    switch(severity) {
        case 'warning': return 'exclamation-triangle';
        case 'success': return 'check-circle';
        case 'info': return 'info-circle';
        default: return 'info-circle';
    }
}

// Event Listeners
function setupEventListeners() {
    // Category filter
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderFoodGrid();
        });
    });
    
    // Search
    foodSearch.addEventListener('input', renderFoodGrid);
    
    // Clear all
    clearAllBtn.addEventListener('click', () => {
        selectedFoods = [];
        updateSelectedFoodsList();
    });
    
    // Analyze
    analyzeBtn.addEventListener('click', analyzeMeal);
    
    // Profile inputs auto-save
    document.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('change', () => {
            console.log('Profile updated:', getUserProfile());
        });
    });
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Add some sample data for demonstration
window.onload = function() {
    // Add some sample foods
    setTimeout(() => {
        addFood(1); // Apple
        addFood(3); // Chicken Breast
        addFood(5); // Broccoli
        updateServings(3, 1); // Extra serving of chicken
    }, 500);
};