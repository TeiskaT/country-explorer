// =====================================================================
// === 1. DOM ELEMENT REFERENCES: Connect JavaScript to HTML elements ===
// These are the interactive parts of the page we will read from or update
// =====================================================================

const grid = document.getElementById("grid"); // Container where country cards will be displayed.
const q = document.getElementById("q"); // Input field for the search query (country name).
const region = document.getElementById("region"); // Dropdown/Select element for filtering by region.
const onlyFav = document.getElementById("only-fav"); // Button/Checkbox to toggle showing only favourite countries.
const status = document.getElementById("status"); // Element to display loading status or messages.

// =====================================================================
// === 2. STATE & PERSISTENCE: Variables and keys for data storage ===
// These hold the app's data and ensure favourites survive page reloads
// =====================================================================

const FAV_KEY = "country_favourites_v1"; // Key used to store and retrieve favourites in localStorage.
let all = []; // Array to store all loaded country objects.
let fav = loadFav(); // Object to store favourite countries (keys are country codes).
let showFavOnly = false; // Boolean flag to track if only favourites should be displayed.

// =====================================================================
// === 3. FAVOURITES: Load and save from browser's localStorage ===
// localStorage allows data to persist even after closing the browser
// =====================================================================
// loadFav(): retrieves saved favourites or returns empty object
function loadFav(){
  // localStorage.getItem() returns string or null
  // JSON.parse() converts JSON string to JavaScript object
  // try/catch prevents crash if data is corrupted
  try{ 
    return JSON.parse(localStorage.getItem(FAV_KEY)) || {}; 
  } catch {
    // If parsing fails, return empty object
    return {} 
  }
}
// saveFav(): converts favourites object to JSON and saves to localStorage
function saveFav(){ 
  // JSON.stringify() converts object to string
  localStorage.setItem(FAV_KEY, JSON.stringify(fav)); 
}

// =====================================================================
// === 4. UTILITY: Generate flag image URL from country code ===
// Uses flagcdn.com - a reliable, free flag image service
// =====================================================================
// flagUrl(): takes 2-letter country code (e.g. "FI") and returns image URL
function flagUrl(code){
  // String(code) ensures input is string
  // .toLowerCase() makes it lowercase for URL
  // w160 = width of 160px, perfect for cards
  return `https://flagcdn.com/w160/${String(code).toLowerCase()}.png`; 
}

// =====================================================================
// === 5. DATA FETCHING: Load all countries from REST Countries API ===
// Uses modern async/await syntax for cleaner promise handling
// =====================================================================
// load(): main function to fetch and process country data
async function load(){
  // Show loading message while waiting for API
  status.textContent = "Loading country data..."; 
  try{
    // fetch() returns a Promise. await pauses until response arrives
    // ?fields=... limits data to only what we need (faster, smaller payload)
    const res = await fetch("https://restcountries.com/v3.1/all?fields=name,cca2,region,capital,population"); 
    // .json() parses the response body as JSON
    const data = await res.json(); 
    
    // Transform complex API objects into simple, clean objects
    all = data.map(c => ({ 
      // c.name.common: official common name (e.g. "Finland")
      name: c.name.common,
      // c.cca2: 2-letter country code (e.g. "FI")
      code: c.cca2,
      // c.region: continent (e.g. "Europe") or "Unknown" if missing
      region: c.region || "Unknown",
      // Some countries have multiple capitals (e.g. Bolivia)
      // Array.isArray() checks if capital is array
      capital: Array.isArray(c.capital) ? c.capital.join(", ") : (c.capital || "N/A"),
      // Population as number, default to 0 if missing
      population: c.population || 0
    })).sort((a,b)=>a.name.localeCompare(b.name)); // Sort alphabetically by name
    
    // Success: show how many countries loaded
    status.textContent = `Loaded ${all.length} countries`; 
    // Render the initial view
    render(); 
  } catch(e){
    // Network error, CORS block, or API down
    status.textContent = "Failed to load countries. Please try again."; 
  }
}

// =====================================================================
// === 6. FILTERING: Apply search, region, and favourites filters ===
// Returns a filtered array of countries based on current UI state
// =====================================================================
// filtered(): core filtering logic
function filtered(){
  // Get current search term, trim whitespace, convert to lowercase
  const term = q.value.trim().toLowerCase(); 
  // Get selected region from dropdown
  const reg = region.value; 
  
  // Start with all countries, then apply filters
  let list = all.filter(c =>
    // If no search term OR country name contains term (case-insensitive)
    (!term || c.name.toLowerCase().includes(term)) && 
    // If no region selected OR country matches selected region
    (!reg || c.region === reg)
  ); 
  
  // If "favourites only" is active, filter to only favourited countries
  if(showFavOnly){
    list = list.filter(c => !!fav[c.code]); 
  }
  return list; // Return final filtered list
}

// =====================================================================
// === 7. RENDERING: Update the DOM with current filtered data ===
// Clears grid and rebuilds it from scratch - efficient for small datasets
// =====================================================================
// render(): main UI update function
function render(){
  // Get the current filtered list of countries
  const list = filtered(); 
  // Remove all existing cards
  grid.innerHTML = ""; 
  
  // If no countries match filters, show message
  if(list.length === 0){
    const p = document.createElement("p");
    p.textContent = "No matches found.";
    p.style.color = "#66788a";
    grid.appendChild(p);
    return;
  }
  
  // For each country in filtered list, create and append a card
  list.forEach(c => grid.appendChild(card(c))); 
}

// =====================================================================
// === 8. CARD CREATION: Build a single country card element ===
// Returns a complete <article> element ready to insert into DOM
// =====================================================================
// card(c): creates one country card using the country object 'c'
function card(c){
  // Main card container - semantic <article> for accessibility
  const wrap = document.createElement("article");
  wrap.className = "card";
  wrap.setAttribute("aria-label", c.name); // Screen reader support

  // Card Header: country name on gradient background
  const head = document.createElement("div");
  head.className = "card-head";
  // innerHTML with template literal for bold name
  head.innerHTML = `${c.name}`;
  wrap.appendChild(head);

  // Body: flag  and details (region, capital, population)
  const body = document.createElement("div");
  body.style.padding = "10px";
  body.innerHTML = `
    <img alt="Flag of ${c.name}" src="${flagUrl(c.code)}" width="160" height="120" style="display:block;border-radius:8px;margin-bottom:8px;" />
    <div class="meta">
      Region: ${c.region}<br>
      Capital: ${c.capital}<br>
      Population: ${c.population.toLocaleString()}
    </div>
  `;
  wrap.appendChild(body);

  // Card Actions: favourite button and status badge
  const actions = document.createElement("div");
  actions.style.display = "flex";
  actions.style.gap = "8px";
  actions.style.alignItems = "center";
  actions.style.padding = "0 10px 10px";

  // Favourite toggle button
  const btn = document.createElement("button");
  btn.type = "button";
  // Check if this country is currently favourited
  const liked = !!fav[c.code]; 
  btn.textContent = liked ? "Remove favourite" : "Add favourite";
  btn.style.cssText = "background:#fff;border:1px solid #dbe7f0;color:#0b3b58;padding:6px 10px;border-radius:8px;cursor:pointer;";
  
 // Toggle favourite status on click.
  btn.addEventListener("click", () => {
    if(fav[c.code]) delete fav[c.code]; // Remove if present.
    else fav[c.code] = true; // Add if not present.
    saveFav(); // Save updated favourites to localStorage.
    render(); // Re-render the list to update the button/tag state and possibly the list itself.
  });

  // Badge: visual indicator of favourite status
  const tag = document.createElement("span");
  tag.className = "badge";
  tag.textContent = liked ? "Favourite" : "Country";

  // Add button and badge to actions container
  actions.appendChild(btn);
  actions.appendChild(tag);
  // Add actions to card
  wrap.appendChild(actions);

  // Return the complete card element
  return wrap; 
}

// =====================================================================
// === 9. EVENT LISTENERS: Enable real-time interactivity ===
// These make the app respond instantly to user actions
// =====================================================================
// Live search: update results as user types
q.addEventListener("input", render); 
// Region filter: update when dropdown changes
region.addEventListener("change", render); 
// Favourites toggle: switch between all and favourites only
onlyFav.addEventListener("click", () => { 
  // Flip the boolean flag
  showFavOnly = !showFavOnly; 
  // Update button text
  onlyFav.textContent = showFavOnly ? "All countries" : "Favourites only"; 
  // Re-render with new filter
  render(); 
}); 

// =====================================================================
// === 10. INITIALIZATION: Start the application ===
// This runs immediately when the script loads
// =====================================================================
// Begin by loading country data from the API
load(); 