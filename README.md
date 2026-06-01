# My-List

My-List is a category-based task management web app built with vanilla HTML, CSS and JavaScript.

It organises tasks into four categories:
- Home
- Urgent (with due date countdown)
- Work (with due date countdown)
- Leisure

## Features
- Live due date countdown that ticks down by days, hours, minutes and seconds — and switches to overdue once the deadline passes
- Unread task badges on each category tab showing the number of incomplete tasks
- Inline task editing, deletion and completion
- Completed tasks persist across page refreshes using localStorage
- Responsive design with a sliding mobile drawer navigation
- Smooth animations and empty state messages per category

## What It Solves
Managing tasks across different areas of life can get overwhelming and disorganised. Urgent deadlines end up buried next to grocery lists. Work tasks get mixed in with leisure plans. Without a clear structure, important things get missed.
My-List solves this by giving each area of life its own dedicated space, making it easy to focus on what matters in the moment  whether that is a work deadline, an urgent priority, or something fun planned for later.

## Technologies Used
- HTML
- CSS
- JavaScript

## What I Learned
- Building a Single Page Application (SPA) without any framework
- localStorage for data persistence across sessions
- Event delegation for efficient DOM event handling
- Live countdowns using the Date API and setInterval
- Inline editing by replacing DOM elements in place
- Responsive layout with CSS transforms for the mobile drawer

## Live Demo
You can view the live project here: [My-List Demo](https://patrick-gif955.github.io/My-todo-project/)
