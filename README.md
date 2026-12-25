# Elite Motors

A luxury car showroom and management platform built with **Node.js, Express.js, MongoDB, and Pug**.

Elite Motors provides a public-facing car showroom where visitors can explore available vehicles, view detailed specifications, and browse car collections. It also includes an administrative dashboard for managing cars and customer reviews.

## Screenshots

### Home Page

![Home Page](screenshots/home-1.png)

![Home Page - Featured Cars](screenshots/home-2.png)

![Home Page - Locations](screenshots/home-3.png)

![Home Page - Contact](screenshots/home-4.png)

### Car Collection & Details

![Car Collection](screenshots/collection.png)

![Car Details](screenshots/car-details.png)

### Authentication & User Profile

![Login](screenshots/login.png)

![Signup](screenshots/signup.png)

![Forgot Password](screenshots/forgot-password.png)

![User Profile](screenshots/profile.png)

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

![Cars Management](screenshots/cars-management.png)

![Car Creation Modal](screenshots/car-creation-modal.png)

![Car Gallery Modal](screenshots/car-gallery-modal.png)

![Reviews Management](screenshots/reviews-management.png)

![users Management](screenshots/users-management.png)

## Features

- Browse the car collection.
- View detailed car information and specifications.
- User authentication and account management.
- Password recovery functionality.
- User profile management.
- Admin dashboard.
- Car management through the admin dashboard.
- Car creation and gallery management.
- Customer reviews management.

## Technologies Used

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

### Frontend

- Pug
- CSS
- JavaScript
- Three.js

### Security & Authentication

- JSON Web Tokens (JWT)
- bcryptjs
- Helmet
- express-rate-limit
- express-mongo-sanitize
- Validator

### Other Tools & Libraries

- Multer
- Sharp
- Nodemailer
- Morgan
- Cookie Parser
- CORS

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/mobadrr/elite-motors.git
```

### 2. Navigate to the project directory

```bash
cd elite-motors
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root and configure the environment variables required by the application.

### 5. Run the development server

```bash
npm run dev
```

The application will start using Node.js watch mode.

### 6. Run in production mode

```bash
npm start
```

### 7. Rebuild the 3D landing page (only after changing it)

The 3D car on the home page is written in `src/client/showcase.js` and bundled into `src/public/js/showcase.js`. The bundle is committed, so this is only needed after editing the source:

```bash
npm run build:showcase
```

## Project Structure

```text
elite-motors/
├── screenshots/
├── src/
│   ├── client/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── public/
│   ├── routes/
│   ├── utils/
│   ├── views/
│   ├── app.js
│   └── server.js
├── .gitignore
├── package.json
└── README.md
```

## Author 

**Mohamed Ibrahim Mohamed Badr**

- GitHub: [mobadrr](https://github.com/mobadrr)
- LinkedIn: [Mohamed Badr](https://www.linkedin.com/in/mobadrr/)

## Credits

3D car: [Porsche 911 (930) Turbo 1975](https://sketchfab.com/3d-models/porsche-911-930-turbo-1975-de1ffd344c41481892511f7fd332c136) by [Lexyc16](https://sketchfab.com/Lexyc16), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Compressed, recoloured and split into movable parts for this site.
