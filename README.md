# RoomRibbon · Room booking calendar

[Open the app](https://vamshi-roomribbon.vercel.app) · [M.R. Vamshi](https://github.com/rvmrv)

Reserve a room, catch overlapping requests and find the next free slot.

The schedule shows all rooms for the chosen date. Availability follows your room and time selection. Use local time and same-day bookings.

## Design

The [domain logic](dist/model.mjs) and [browser controls](dist/app.mjs) are separate ES modules. Web Locks serialize local updates, localStorage persists entries and storage events refresh other tabs in the same browser profile. The print view can be saved as a PDF. No third-party scripts, cookies, network API or account setup.

## Run and test

Use a current browser, Node.js 24 for the tests and Python 3 for the static server.

    node --test tests/workflow.test.mjs
    python -m http.server 8080 --directory dist --bind 127.0.0.1

Visit http://127.0.0.1:8080 and open a second tab. Deploy dist to an HTTPS static host.

## Boundaries

This is an independent AI-assisted, single-browser project. Anyone with this browser profile can access or edit saved entries. There is no server, backup, user authentication or cross-device collaboration. Use non-sensitive data. Reset restores the initial state.

## Practical walkthrough

Select a free hour to fill the reservation form. The booking is checked again when saved. Export the current report and state to JSON.

## Earlier links

Looking for the original Solidity collection? The six projects now have [individual repositories and live demos](https://ravivamshi90.vercel.app/lab). The [original source snapshot](https://github.com/rvmrv/vamshi-roomribbon/tree/solidity-archive) is preserved on a separate branch.
