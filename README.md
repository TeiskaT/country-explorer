Country Explorer is a simple, single-page application for browsing and filtering global country data with local persistence for user favourites.

Key Features:

This application fetches real-time country information from the REST Countries API and provides a responsive interface for exploring the data.

Comprehensive Data: Displays essential country details, including Name, Flag, Region, Capital, and Population.
Real-Time Search: Instantly filter countries by name as you type.
Region Filtering: Select a specific region (e.g., Asia, Europe) to narrow down the list.
Local Favourites: Users can mark any country as a "Favourite." This preference is stored persistently using localStorage.
Favourites-Only View: A toggle button allows users to quickly switch between viewing all countries and only their saved favourites.
Efficient Rendering: Uses dynamic DOM manipulation to quickly render and update the country cards based on filtering criteria.

This project is a standalone single-page application and does not require a build process or server to run. You only need a modern web browser (Chrome, Firefox, Edge, Safari, etc.).

Running Locally:

To run the application on your local machine, follow these steps:

Windows:
1.	Download the files: Save the index.html, styles.css, and app.js into a new folder
2.	Open in Browser: Navigate to the folder, right-click on the index.html file, and select Open with > [Your preferred browser].
   
macOS:
1.	Download the files: Save the files (index.html, styles.css, app.js) into a new folder
2.	Open in Browser: Double-click the index.html file. macOS will automatically open it in your default web browser.


Reflection:

Developing a data-driven web application using vanilla JavaScript reinforced the foundational principles of web development, especially around data fetching and dynamic DOM manipulation.
One of the key learning points was managing the application state using global variables (all, fav, showFavOnly) and centralizing all UI changes through the single render() function. This "re-render everything" approach, while simple and effective for small projects, taught me the importance of a clear data flow. When a user interacts with a feature, for exmplae like clicking the "Add favourite" button, the flow is: Update data (fav), persist data (saveFav), and then update UI (render). This three-step cycle is the core of most modern front-end architectures.
Using localStorage is excellent for simple, single-device persistence, but for a real-world application, I would migrate the fav storage for example to a cloud database. This would allow users to access their favourites across multiple devices and sessions, offering a significantly better user experience.

<img width="1087" height="694" alt="Screenshot 2025-11-12 at 21 01 45" src="https://github.com/user-attachments/assets/1127d4b5-4762-4891-b3af-73eaae77d7e1" />


<img width="1073" height="643" alt="Screenshot 2025-11-12 at 21 02 00" src="https://github.com/user-attachments/assets/c50d984a-61bc-4c20-950f-48ae07876141" />

<img width="1258" height="642" alt="Screenshot 2025-11-12 at 21 02 23" src="https://github.com/user-attachments/assets/2670c43a-5963-42ff-9eb9-cc46696ed785" />



