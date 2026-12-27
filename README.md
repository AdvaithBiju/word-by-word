# Word by Word

A web app that helps Malayalam and German speakers in Class 10–12 understand their English lessons one word at a time. Every word has a meaning in the student's language and is linked to a pixel-art picture made in Phaser.

## Run it
Open `index.html` in Chrome or Edge. You don't need a server or an install step.

## Files
- `js/lessons.js`: all lessons, word meanings, and which word lights up which picture
- `js/sprites.js`: all the pixel art, drawn as text (one character = one pixel)
- `js/stage.js`: the Phaser picture and its animations
- `js/app.js`: the screens (language → class → book → lesson)
- `lib/phaser.min.js`: Phaser 3.80.1

## Add a lesson
1. Copy one `LESSONS[...]` block in `js/lessons.js` and change the text.
2. Add its id to a book in `CATALOG`.
3. Add any new words to `gloss`. Common words are already in `DICT`.

## Change the art
Edit the rows in `js/sprites.js`. The colours are in `PALETTE`.

## Content
All four sample lessons are public domain. Two are Aesop fables, retold for this app. Two are Robert Frost poems from 1923. Frost died in 1963, so his work is public domain in India.
