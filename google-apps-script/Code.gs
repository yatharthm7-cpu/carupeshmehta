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
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss') + ' IST';

    if (payload.type === 'articleship') {
      return handleArticleship(ss, payload, timestamp);
    }

    if (payload.type === 'consultation') {
      return handleConsultation(ss, payload, timestamp);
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
    'College / University',
    'Current Academic Status',
    'Areas of Interest',
    'Career Vision (5-15 Years)',
    'Vision (15-20 Years)',
    'Preferred Joining Date',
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
    data.collegeName || '',
    data.academicStatus || '',
    data.areasOfInterest || '',
    data.careerVision5to15 || '',
    data.careerVision15to20 || '',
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
      'College / University: ' + (data.collegeName || ''),
      'Academic Status: ' + (data.academicStatus || ''),
      'Areas of Interest: ' + (data.areasOfInterest || ''),
      'Preferred Joining Date: ' + (data.preferredJoiningDate || ''),
      '',
      'Where do you see yourself in the professional career after 5-15 years?',
      data.careerVision5to15 || '',
      '',
      'Where do you see yourself after 15-20 years?',
      data.careerVision15to20 || '',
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
