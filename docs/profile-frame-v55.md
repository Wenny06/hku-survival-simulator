# Passport frame correction

The V5.4 passport is664 logical pixels high with46 pixels of vertical padding. Its nine nonshrinking flex children plus eight10-pixel gaps already exceed the inner content height. A title list wrapping to a second line adds about25 more pixels. `overflow:hidden` then cuts the footer button against the panel's lower edge; increasing the outer height would only move the issue toward the game viewport.

`src/profile-frame-v55.css` preserves the existing content order, frame dimensions and text sizes. It changes the flex gap to6 pixels, reduces only the achievement strip's vertical padding, gives two title rows a53-pixel viewport, and reserves58 pixels for the footer including a43-pixel button and clear space for its lower shadow. The whole passport has no scrolling body.

Browser checked in the managed Vite preview at1363×936. The actual game scale was1.0648. Opened the fully cleared Matthew passport through the normal default-student card, with nine earned titles. The English titles naturally occupied two full lines; the Chinese titles occupied one. No storage mutation or developer-console injection was used.

| Observed bounds | Before, Chinese | After, Chinese | After, English |
| --- | ---: | ---: | ---: |
| Panel top / bottom |114.47 /821.52|114.47 /821.52|114.47 /821.52|
| Panel client / scroll height |703 /713|703 /703|703 /703|
| Footer top / bottom |741.88 /805.39|733.28 /795.03|733.28 /795.03|
| Full-day button top / bottom |753.52 /805.39|742.83 /788.61|742.83 /788.61|
| Title-list height |29.81|29.81|55.59|

The repaired full-day button ends32.91 screen pixels above the panel's lower border, leaving its shadow fully visible. The chapter controls, achievement button, footer text and complete rounded panel border were visually inspected in both languages. All five chapters remain visible together.
