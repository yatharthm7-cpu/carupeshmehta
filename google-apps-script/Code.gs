/**
 * CA Rupesh Mehta & Associates — Google Sheets + Google Drive + Email Webhook
 *
 * Receives verified POST requests from the website backend (/api/articleship and /api/schedule):
 * 1. Saves Articleship applications into the "Articleship Applications" tab
 *    and uploads Resume/CV files into Google Drive ("CA Rupesh Mehta - Articleship Resumes").
 * 2. Saves Book Consultation requests into the "Consultations" tab.
 * 3. Sends instant email notifications to NOTIFY_EMAIL.
 *
 * Security:
 * - Set Script Property `WEBHOOK_SECRET` (Project Settings -> Script Properties)
 *   to match `GOOGLE_APPS_SCRIPT_SECRET` in Vercel / .env.
 */

const NOTIFY_EMAIL = 'admin@carupeshmehta.com';
const RESUME_FOLDER_NAME = 'CA Rupesh Mehta - Articleship Resumes';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, error: 'Empty payload' });
    }

    const payload = JSON.parse(e.postData.contents);
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET');

    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd/MM/yyyy HH:mm:ss') + ' IST';

    if (payload.type === 'articleship') {
      return handleArticleship(ss, payload, timestamp);
    }

    if (payload.type === 'consultation') {
      return handleConsultation(ss, payload, timestamp);
    }

    if (payload.type === 'get_content') {
      return handleGetContent(ss);
    }

    if (payload.type === 'save_content') {
      return handleSaveContent(ss, payload, timestamp);
    }

    if (payload.type === 'get_submissions') {
      return handleGetSubmissions(ss);
    }

    if (payload.type === 'send_admin_otp') {
      return handleSendAdminOtp(payload, timestamp);
    }

    return jsonResponse({ success: false, error: 'Unknown submission type' });
  } catch (err) {
    return jsonResponse({ success: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

function handleArticleship(ss, data, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Articleship Applications', [
    'Timestamp (IST)',
    'Full Name',
    'Phone Number',
    'Email',
    'Address',
    'Areas of Interest',
    'Career Vision (5-15 Years)',
    'Vision (15-20 Years)',
    'Preferred Joining Date (DD/MM/YYYY)',
    'Resume / CV Link',
  ]);

  let resumeUrl = 'Not uploaded';
  if (data.resumeBase64 && data.resumeFileName) {
    const folder = getOrCreateDriveFolder(RESUME_FOLDER_NAME);
    const safeName = String(data.fullName || 'Applicant').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = safeName + '_' + String(data.resumeFileName);
    const bytes = Utilities.base64Decode(data.resumeBase64);
    const blob = Utilities.newBlob(bytes, data.resumeMimeType || 'application/pdf', fileName);
    const file = folder.createFile(blob);
    resumeUrl = file.getUrl();
  }

  sheet.appendRow([
    timestamp,
    data.fullName || '',
    data.phone || '',
    data.email || '',
    data.address || '',
    data.areasOfInterest || '',
    data.careerVision5to15 || 'Not provided',
    data.careerVision15to20 || 'Not provided',
    data.preferredJoiningDate || '',
    resumeUrl,
  ]);

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    replyTo: data.email || NOTIFY_EMAIL,
    subject: 'New Articleship Application: ' + (data.fullName || 'Applicant'),
    body: [
      'A new Articleship application has been received and saved to Google Sheets.',
      '',
      'Timestamp: ' + timestamp,
      'Full Name: ' + (data.fullName || ''),
      'Phone: ' + (data.phone || ''),
      'Email: ' + (data.email || ''),
      'Address: ' + (data.address || ''),
      'Areas of Interest: ' + (data.areasOfInterest || ''),
      'Preferred Joining Date: ' + (data.preferredJoiningDate || ''),
      '',
      'Where do you see yourself in the professional career after 5-15 years?',
      data.careerVision5to15 || 'Not provided',
      '',
      'Where do you see yourself after 15-20 years?',
      data.careerVision15to20 || 'Not provided',
      '',
      'Resume / CV (Google Drive): ' + resumeUrl,
    ].join('\n'),
  });

  return jsonResponse({ success: true, resumeUrl: resumeUrl });
}

function handleConsultation(ss, data, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Consultations', [
    'Timestamp (IST)',
    'Name',
    'Service',
    'Email',
    'Phone',
    'Preferred Date',
    'Preferred Time',
  ]);

  sheet.appendRow([
    timestamp,
    data.name || '',
    data.serviceType || '',
    data.email || '',
    data.phone || '',
    data.date || '',
    data.time || '',
  ]);

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    replyTo: data.email || NOTIFY_EMAIL,
    subject: 'New Consultation Request: ' + (data.serviceType || 'Inquiry'),
    body: [
      'A new Consultation booking has been received and saved to Google Sheets.',
      '',
      'Timestamp: ' + timestamp,
      'Name: ' + (data.name || ''),
      'Service: ' + (data.serviceType || ''),
      'Email: ' + (data.email || ''),
      'Phone: ' + (data.phone || ''),
      'Preferred Date: ' + (data.date || ''),
      'Preferred Time: ' + (data.time || ''),
    ].join('\n'),
  });

  return jsonResponse({ success: true });
}

function handleGetContent(ss) {
  const sheet = ss.getSheetByName('Site Content');
  if (!sheet || sheet.getLastRow() < 2) {
    return jsonResponse({ success: true, content: null });
  }
  const raw = sheet.getRange(2, 1).getValue();
  if (!raw) {
    return jsonResponse({ success: true, content: null });
  }
  try {
    return jsonResponse({ success: true, content: JSON.parse(String(raw)) });
  } catch (e) {
    return jsonResponse({ success: true, content: null });
  }
}

function handleSaveContent(ss, payload, timestamp) {
  const sheet = getOrCreateSheet(ss, 'Site Content', ['Content JSON', 'Last Updated (IST)']);
  sheet.getRange(2, 1).setValue(String(payload.contentJson || '{}'));
  sheet.getRange(2, 2).setValue(timestamp);
  return jsonResponse({ success: true, updatedAt: timestamp });
}

function handleGetSubmissions(ss) {
  const readTab = function (sheetName) {
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet || sheet.getLastRow() < 2) return [];
    const values = sheet.getDataRange().getValues();
    const headers = values[0].map(function (h) {
      return String(h || '').trim();
    });
    const rows = [];
    for (let i = values.length - 1; i >= 1; i--) {
      const obj = {};
      for (let j = 0; j < headers.length; j++) {
        const cell = values[i][j];
        if (cell instanceof Date) {
          obj[headers[j]] = Utilities.formatDate(cell, 'Asia/Kolkata', 'dd/MM/yyyy HH:mm:ss') + ' IST';
        } else {
          obj[headers[j]] = cell !== null && cell !== undefined ? String(cell) : '';
        }
      }
      rows.push(obj);
    }
    return rows;
  };

  return jsonResponse({
    success: true,
    consultations: readTab('Consultations'),
    articleship: readTab('Articleship Applications'),
  });
}

function handleSendAdminOtp(payload, timestamp) {
  const otp = String(payload.otp || '').trim();
  const user = String(payload.username || 'admin').trim();
  if (!/^\d{6}$/.test(otp)) {
    return jsonResponse({ success: false, error: 'Invalid OTP format' });
  }

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: 'Admin Portal 2FA Verification Code: ' + otp,
    body: [
      'Your one-time verification code for the CA Rupesh Mehta & Associates Admin Portal is:',
      '',
      '    ' + otp,
      '',
      'Account: ' + user,
      'Requested At: ' + timestamp,
      'Expires In: 5 minutes',
      '',
      'If you did not attempt to sign in to /admin, please ignore this email and change ADMIN_PASSWORD in Vercel immediately.',
    ].join('\n'),
  });

  return jsonResponse({ success: true });
}

function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getOrCreateDriveFolder(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) {
    return folders.next();
  }
  return DriveApp.createFolder(folderName);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
