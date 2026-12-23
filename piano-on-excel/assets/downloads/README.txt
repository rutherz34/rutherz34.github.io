PIANO ON EXCEL

You need the Excel desktop app, on Windows or Mac.

1. Extract the whole zip file. Do not open the workbook inside the zip.
2. Put the folder in a normal place, such as Downloads. Do not use a folder
   linked to OneDrive or SharePoint. Keep piano.xlsm and piano-88-keys-mp3
   next to each other.

WINDOWS
3. Right-click piano.xlsm and choose Properties. If you see Unblock, tick it
   and click OK.
4. Open piano.xlsm and allow the macros.

MAC (macOS 13 or later)
3. Open Terminal. Type  sh  and a space, drag the file install_helpers.sh
   (in the folder code/mac) into the Terminal window, and press Return.
   Wait for the words "Helpers installed".
   This copies two small sound helpers into Excel's own script folder. It also
   removes the "downloaded from the internet" mark from those two copies,
   because macOS would not run them otherwise.
4. Open piano.xlsm and allow the macros.

PLAY
Click a key to hear it. User's Manual.pdf explains the rest.
To play a song, open a file from the music folder in Excel, copy its rows
without the headings, and paste them into the Music sheet from cell B6.

The piano sounds are by Liam Lee (MIT License). See SOUNDS-LICENSE.txt.
