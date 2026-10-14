# UI Rides — Campus Ride-Matching Prototype

UI Rides is a campus ride-matching prototype I developed as part of my research work on an **Automated Logistics and Transportation Management System for the University of Ibadan**.

I started developing the prototype on my PC using **HTML, CSS, and JavaScript**. The goal is to demonstrate how students and campus drivers could be connected through a simple digital ride-request and matching system.

## How I Run the Project

I run the project locally on my computer using a web browser.

1. Open the project folder in VS Code.
2. Open `index.html` in Chrome or Microsoft Edge.
3. An internet connection is needed for the map tiles, place search, and road routes.
4. The application can also be opened using the **Live Server** extension in VS Code.

## Testing the Prototype

The prototype supports both **Rider** and **Driver** accounts.

For testing, I use two tabs in the **same browser**. I do not use an incognito window.

### Driver

1. Create a Driver account.
2. Sign in as the driver.
3. Select **Go Online** to become available.
4. Wait for a ride request from a rider.
5. Accept the request.
6. Follow the ride through the available trip stages.

### Rider

1. Create a Rider account.
2. Select a pickup location.
3. Select a destination.
4. Request a ride.
5. The system displays available drivers.
6. A driver can accept the request.
7. If the first driver is late, the rider can switch to a closer available driver.

## Map Features

The map allows me to select locations around the University of Ibadan campus.

- **Pin on map** — allows me to manually select a location.
- **Place search** — allows me to search for a campus location by name.
- **Streets / Satellite** — allows me to switch between map views.
- **Road routes** — displays the route between the pickup and destination points.

## Campus Map Configuration

The campus locations and boundary can be adjusted from:

`js/app.js`

At the beginning of the file, I can edit:

- `PLACES` — contains the campus landmarks and searchable locations.
- `BOUNDS` — defines the campus boundary used by the map.

I can update these values when I need to improve the accuracy of the University of Ibadan campus map.

## Map Colours

The prototype uses different colours to make the different users and ride locations easy to understand:

# Colour - Meaning 

Yellow - Available driver 
Orange - Driver currently on a trip 
Green ring - Pickup location 
Red ring - Destination 
Navy - Rider 

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Map services and map tiles
- Browser Local Storage

## Project Purpose

This prototype is mainly intended to demonstrate the **user-side ride-matching process** in a University of Ibadan campus transportation environment.

The prototype is not intended to replace the existing campus transport system. Instead, it provides a practical demonstration of how some transportation activities could be handled digitally, including:

- Rider registration
- Driver registration
- Driver availability
- Ride requests
- Driver acceptance
- Rider-driver matching
- Pickup and destination selection
- Route display
- Switching to a closer driver

## Project Status

This is a **prototype under development**. I am continuing to improve the interface, map locations, ride-matching process, and overall user experience as the research and implementation progress.
