# Expense Tracker - Frontend

A modern, user-friendly expense tracking application built with React and Vite. This frontend application allows users to manage, categorize, and analyze their expenses efficiently.

## 📋 Project Overview

The Expense Tracker is a web-based financial management tool designed to help users:

- Track personal and business expenses
- Organize expenses into multiple lists
- Categorize spending
- View spending patterns and statistics
- Filter and search expenses by various criteria
- Analyze monthly expense trends

## ✨ Features

- **Multiple Expense Lists**: Create and manage separate expense lists for different purposes (personal, work, projects, etc.)
- **Add & Edit Expenses**: Easily add new expenses or update existing ones with description, amount, category, and date
- **Category Management**: Organize expenses by categories (General, Food, Transportation, Utilities, etc.)
- **Advanced Filtering**:
    - Filter by month
    - Filter by category
    - Filter by date range (from/to)
    - Search by description or keywords
- **Analytics & Insights**:
    - View total expenses by category
    - See spending breakdown by category
    - Monthly expense trends visualization
    - Currency formatting (USD)
- **Error Handling**: User-friendly error messages and notifications
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Real-time Updates**: Instant UI updates when expenses are added, edited, or deleted

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** (comes with Node.js) or **yarn**
- **Backend API** running (See API Configuration below)

### Installation

1. **Clone the repository** (if applicable):

    ```bash
    git clone <repository-url>
    cd expense-tracker-frontend
    ```

2. **Install dependencies**:

    ```bash
    npm install
    ```

3. **Configure API endpoint** (Optional):
   Create a `.env.local` file in the project root (or use the default):

    ```
    VITE_API_URL=http://localhost:5000/api
    ```

    The application will use `http://localhost:5000/api` by default if no environment variable is set.

### Running the Development Server

Start the development server with:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` (or another port if 5173 is in use). The page will automatically reload when you make changes to the code.

## 📖 How to Use the Application

### 1. Creating an Expense List

- On the left sidebar, enter a name for your expense list in the "New List" form
- Add an optional description
- Click "Create List"
- Your new list will appear in the lists panel

### 2. Selecting a List

- Click on any expense list from the left panel to select it
- All expenses for that list will be displayed

### 3. Adding an Expense

- In the expense form (top section), enter:
    - **Description**: What you spent money on
    - **Amount**: How much you spent (in USD)
    - **Category**: Choose a category or select "General"
    - **Date**: The date of the expense (defaults to today)
- Click "Add Expense"

### 4. Editing an Expense

- Click the "Edit" button on any expense in the list
- Modify the details in the form
- Click "Update Expense"

### 5. Deleting an Expense

- Click the "Delete" button on any expense
- The expense will be removed immediately

### 6. Filtering Expenses

**By Month**:

- Use the month dropdown filtered to the current year's expenses

**By Category**:

- Use the category filter to view only expenses in a specific category

**By Date Range**:

- Use "From Date" and "To Date" fields to filter expenses within a specific period

**By Description**:

- Use the search box to find expenses by keywords in the description

### 7. Viewing Analytics

- **Category Summary**: View how much you've spent in each category
- **Monthly Trends**: See your spending patterns across the current year by month
- **Total Stats**: Track your total spending across all expenses in the selected list

## 🏗️ Project Structure

```
src/
├── App.jsx          # Main application component with all functionality
├── App.css          # Application styling
├── main.jsx         # React entry point
├── index.css        # Global styles
└── assets/          # Static assets (images, icons, etc.)

public/              # Static files served as-is

Configuration Files:
├── package.json     # Project dependencies and scripts
├── vite.config.js   # Vite configuration
└── eslint.config.js # ESLint rules for code quality
```

## 🔧 Available Commands

| Command           | Description                                                    |
| ----------------- | -------------------------------------------------------------- |
| `npm run dev`     | Start the development server with hot module replacement (HMR) |
| `npm run build`   | Build the application for production                           |
| `npm run lint`    | Check code quality with ESLint                                 |
| `npm run preview` | Preview the production build locally                           |

## 🛠️ Technology Stack

- **React** (v19.2.4): UI library for building interactive user interfaces
- **Vite** (v8.0.4): Fast build tool and development server
- **JavaScript (ES Module)**: Modern JavaScript with import/export
- **CSS**: Styling for responsive design

## 📡 API Integration

The frontend connects to a backend API for:

- Fetching expense lists
- Creating, updating, and deleting expenses
- Persisting data to the server

**Default API Base URL**: `http://localhost:5000/api`

**Expected API Endpoints** (example):

- `GET /lists` - Fetch all expense lists
- `POST /lists` - Create a new list
- `GET /expenses` - Fetch expenses for a list
- `POST /expenses` - Add a new expense
- `PUT /expenses/:id` - Update an expense
- `DELETE /expenses/:id` - Delete an expense

## 🎨 Customization

### Change API Base URL

Set the `VITE_API_URL` environment variable:

```bash
VITE_API_URL=https://your-api.com/api npm run dev
```

### Modify Categories

Edit the category options in `src/App.jsx` in the expense form section.

### Style Customization

- Global styles: Modify `src/index.css`
- Component styles: Modify `src/App.css`

## 🚨 Troubleshooting

| Issue                        | Solution                                                      |
| ---------------------------- | ------------------------------------------------------------- |
| **Port 5173 already in use** | Vite will automatically use the next available port           |
| **API connection errors**    | Ensure backend is running and `VITE_API_URL` is set correctly |
| **Expenses not loading**     | Check browser console for errors and verify API endpoint      |
| **Changes not reflecting**   | Try refreshing the page or restarting the dev server          |

## 📝 Notes for Developers

- All API calls include error handling with user-friendly messages
- Currency is formatted as USD
- Monthly analytics only show expenses from the current year
- Search is case-insensitive
- Dates are returned in ISO 8601 format

## 🤝 Support

For issues or questions, please check:

1. Browser console (F12) for error messages
2. The API endpoint is accessible
3. The backend service is running

## 📄 License

This project is part of the Expense Tracker application suite.
