1. make the screensaver look the same as the screensaver of the home page, accross all of the site, no matter the current page.
2. in mobile view after a force refresh all of the issue's icons gets broken (it show an question mark `?` instead of the actual image)
3. in mobile view, when opening an item with open panels as windows the scrolling doesn't seems to work properly after a single scroll it gets stuck moreover the scrolling inside each of the opened window panels should be enabled as well, but it's just doesn't work.
4. once an item gets opened, create an animation which suite the specific issue's them the item is at. (this animation should happen on all of the different views, and each animation should be different than the other issues.)
5. The website intruduces a view mechanic (just like in a mac finder app for example), where each view shows the different items and icons in a different format. this views behavior was implemented twice for some reason. once for the desktop and once for the isues- but it should be the exact same behavior and logic. remove the desktop view mode implementation and use the one which is currently exists in the issue's view.
6. issue's icons should look the same at all of the views in all of the issues, e.g. if issue 7 theme is a dog-ear fold, then this should be applied to all of the items in that issue, but the issue's icons in it shoul look distinct like they look on the home page.
7. currently items in icon-view mode, when being opened they spwan multiple windows with related content for the specific item, create a distinct item opening mechanic for every of the other views (e.g. list \ column \ gallery views - like in the macOs finder for example)
8. ones an issue is being opened a pop-up window shows up `floatingPanelsContainer` this panel window opens in the same location for all views, but in some views the current location doesn't fit, change it so for `columns` and `list` views it will be opened at the top right side instead of top left.
9. the views buttons gets broken (unusable) once clicked ones and then after wards without refreshing the user preforms `go back` on the site, clicking the view mode button again won't change the view.
10. make the icon's in the `icon-view` show their label on hover \ selected.


