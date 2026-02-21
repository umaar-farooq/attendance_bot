# 🕐 Slack Attendance Bot

A **Google Apps Script**-powered Slack bot that tracks employee attendance via slash commands. Each employee gets their own monthly sheet tab in a Google Spreadsheet, with support for multiple sign-in/sign-out sessions per day, automatic hour calculation, and channel-based access control.

---

## 📁 Project Structure

```
attendance_bot/
├── README.md                        # Project documentation
└── src/                             # Source files (modular deployment)
    ├── Code.gs                      # Shared utilities (getProperty, formatName)
    ├── Tests.gs                     # Centralized test suite
    ├── doPost.gs                    # Slack POST request handler + command router
    ├── doGet.gs                     # GET health-check endpoint
    ├── handleSignIn.gs              # /sign-in command logic
    ├── handleSignOut.gs             # /sign-out command logic
    ├── handleStatus.gs              # /attendance-status command logic
    ├── getOrCreateSheet.gs          # Per-user monthly sheet creation
    ├── getWorkday.gs                # Workday boundary logic (3 AM cutoff)
    ├── findUserRow.gs               # Date-based row lookup (bottom-up search)
    ├── calculateTotalHours.gs       # Multi-session hour calculation
    ├── isChannelAllowed.gs          # Channel restriction check
    ├── sendDelayedResponse.gs       # Delayed response via response_url
    └── textResponse.gs              # Ephemeral (private) response helper
```

---

## ⚙️ Configuration Guide

### Step 1 — Create a Google Spreadsheet

1. Go to [Google Sheets](https://sheets.google.com) and create a new blank spreadsheet.
2. Copy the **Spreadsheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/SPREADSHEET_ID_HERE/edit
   ```
   The ID is the long alphanumeric string between `/d/` and `/edit`.

### Step 2 — Create the Apps Script Project

1. In your new spreadsheet, go to **Extensions → Apps Script**.
2. Delete any boilerplate code in the default `Code.gs` file.

### Step 3 — Add the Source Files

Create a separate `.gs` file for **each** file in the `src/` directory:

1. In the Apps Script editor, click the **`+`** button next to **Files**.
2. Select **Script** and name it to match the source file (e.g., `doPost`, `handleSignIn`).
3. Copy and paste the contents of each `src/*.gs` file into its corresponding editor file.

> **Note:** All `.gs` files in an Apps Script project share the same global scope — no imports needed.

### Step 4 — Set Script Properties

The bot reads its configuration from **Script Properties** (not hardcoded values). You must set the following:

1. In the Apps Script editor, go to **⚙️ Project Settings** (gear icon in the left sidebar).
2. Scroll down to **Script Properties** and click **Edit script properties**.
3. Add the following properties:

| Property     | Value                 | Description                                    |
| ------------ | --------------------- | ---------------------------------------------- |
| `SHEET_ID`   | `your_spreadsheet_id` | The Spreadsheet ID from Step 1                 |
| `CHANNEL_ID` | `C0XXXXXXXXX`         | The Slack Channel ID where the bot should work |

4. Click **Save script properties**.

> **How to find the Slack Channel ID:** Open Slack → Right-click the channel name → **View channel details** → scroll to the bottom to find the Channel ID (starts with `C`).

### Step 5 — Update the Spreadsheet ID in `doPost.gs`

The `processCommand` function in `doPost.gs` currently has a hardcoded spreadsheet ID. Replace it with your own:

```javascript
// In doPost.gs → processCommand()
var spreadsheet = SpreadsheetApp.openById("YOUR_SPREADSHEET_ID_HERE");
```

> **Tip:** For consistency, you can also replace the hardcoded ID with a call to `getProperty("SHEET_ID")` — which is what `Tests.gs` already uses.

### Step 6 — Deploy as Web App

1. Click **Deploy → New deployment**.
2. Click the ⚙️ gear icon next to **Select type** → choose **Web app**.
3. Configure the deployment:
   - **Description:** `Attendance Bot v1` (or any label you want)
   - **Execute as:** `Me` (your Google account)
   - **Who has access:** `Anyone`
4. Click **Deploy**.
5. **Authorize** the app when prompted (grant access to Spreadsheets and external URLs).
6. Copy the **Web App URL** — you'll need this for Slack.

> ⚠️ **Important:** Every time you edit code, you must create a **New deployment** (or update the existing one) under **Deploy → Manage deployments** for changes to take effect.

### Step 7 — Configure Slack App

1. Go to the [Slack API Dashboard](https://api.slack.com/apps) and click **Create New App → From scratch**.
2. Name your app (e.g., `Attendance Bot`) and select your workspace.

#### Create Slash Commands

Navigate to **Slash Commands** in the left sidebar and add three commands:

| Command              | Request URL     | Short Description               |
| -------------------- | --------------- | ------------------------------- |
| `/sign-in`           | `<Web App URL>` | Sign in for attendance          |
| `/sign-out`          | `<Web App URL>` | Sign out from attendance        |
| `/attendance-status` | `<Web App URL>` | Check today's attendance status |

> Use the same **Web App URL** (from Step 6) for all three commands.

#### Enable Interactivity (optional)

1. Go to **Interactivity & Shortcuts** in the left sidebar.
2. Toggle **Interactivity** to **On**.
3. Set the **Request URL** to the same Web App URL.
4. Click **Save Changes**.

#### Install to Workspace

1. Go to **Install App** in the left sidebar.
2. Click **Install to Workspace** and authorize.

---

## 🗂️ Spreadsheet Structure

The bot creates a **separate sheet tab per employee per month**, named in the format:

```
EmployeeName-YYYY-MM
```

For example: `John Doe-2026-02`

Each sheet has the following columns:

| Column | Header         | Format       | Description                           |
| ------ | -------------- | ------------ | ------------------------------------- |
| A      | Date           | `yyyy-MM-dd` | Workday date                          |
| B      | Sign-In Times  | Text         | Newline-separated sign-in timestamps  |
| C      | Sign-Out Times | Text         | Newline-separated sign-out timestamps |
| D      | Total Hours    | `0.00`       | Calculated total working hours        |
| E      | Status         | Text         | `Signed In` or `Signed Out`           |

> Multiple sessions per day are supported. Each sign-in/out pair is appended as a new line in columns B and C.

---

## 🤖 Slash Commands Reference

### `/sign-in`

Records the current time as a sign-in entry.

- Creates the employee's monthly sheet if it doesn't exist.
- Creates a new row for the day if it's the first sign-in.
- Appends a new session if the user has already signed out.
- **Blocks** duplicate sign-ins (must sign-out first).

### `/sign-out`

Records the current time as a sign-out entry.

- Calculates and updates total working hours for all sessions.
- **Blocks** if the user hasn't signed in yet.
- Updates the status to `Signed Out` when all sessions are complete.

### `/attendance-status`

Displays a detailed attendance summary for the current workday, including:

- Current sign-in/out status
- All session times (in/out pairs)
- Total hours worked

---

## 🌙 Workday Boundary

The bot uses a **3:00 AM cutoff** to determine the workday:

- Any activity **before 3:00 AM** is attributed to the **previous day**.
- Any activity **at or after 3:00 AM** is attributed to the **current day**.

This ensures late-night work sessions are correctly recorded under the day they started.

---

## 🧪 Testing

### Running Tests

1. Open the Apps Script editor.
2. Select `testBot` from the function dropdown at the top.
3. Click **▶ Run**.
4. View results in **View → Execution log**.

The test suite (`Tests.gs`) runs through the following scenarios:

1. ✅ First sign-in (should succeed)
2. ❌ Duplicate sign-in (should fail — already signed in)
3. ✅ Sign-out (should succeed)
4. ❌ Duplicate sign-out (should fail — not signed in)
5. ✅ Second sign-in (should succeed — new session)
6. ✅ Second sign-out (should succeed)
7. 📊 Status check (displays full summary)

> A test sheet tab named `Test User-YYYY-MM` will be created in your spreadsheet.

### Health Check

Visit your **Web App URL** directly in a browser. You should see:

```json
{
  "status": "ok",
  "message": "Bot is running!",
  "timestamp": "2026-02-21T17:20:00.000Z"
}
```

---

## 🔒 Channel Restriction

By default, the bot only responds in the channel matching the `CHANNEL_ID` script property. Commands used in any other channel will receive:

> ❌ This command can only be used in the designated attendance channel.

To **allow all channels**, simply remove or leave the `CHANNEL_ID` script property empty.

---

## 🛠️ Troubleshooting

| Problem                                | Solution                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Bot returns blank / no response        | Check **Execution log** in Apps Script for errors. Ensure the spreadsheet ID is correct.         |
| `❌ Invalid request`                   | Verify the Slack slash command Request URL matches your Web App URL exactly.                     |
| `❌ This command can only be used in…` | Ensure `CHANNEL_ID` script property matches the channel you're using. Or remove it to allow all. |
| Changes not taking effect              | Create a **new deployment** version under Deploy → Manage deployments.                           |
| Authorization errors                   | Re-authorize from Deploy → Test deployments → Authorize. Ensure "Execute as: Me" is set.         |
| Sheet tab names look truncated         | Google Sheets limits tab names to 31 characters. Long usernames are automatically truncated.     |

---

## 📄 License

This project is provided as-is for internal use.
