import PDFDocument from 'pdfkit';

/**
 * Generates a professional PDF document of the parent-teacher meeting summary
 * @param {Object} data - Summary details including student name, summary text, action items, etc.
 * @returns {Promise<Buffer>} - Resolves to a PDF buffer
 */
export function generateSummaryPDF(data) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const buffers = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      resolve(pdfData);
    });
    doc.on('error', (err) => reject(err));

    const {
      studentName = 'Aarav',
      parentName = 'Parent',
      grade = 'N/A',
      teacherName = 'Teacher',
      meetingDate = 'N/A',
      schoolName = 'ParentConnect AI Academy',
      schoolLogo = '', // Base64 if available
      generatedSummary = '',
      actionItems = { parent: [], student: [], teacher: [] },
      closingMessage = '',
      sentiment = 'neutral'
    } = data;

    // --- Styling Colors ---
    const primaryColor = '#4F46E5'; // Purple-Blue Indigo
    const darkNeutral = '#1F2937';  // Charcoal
    const lightNeutral = '#F3F4F6'; // Cool Gray
    const accentLine = '#E5E7EB';   // Border Gray

    // --- 1. Header (School Logo / Brand) ---
    if (schoolLogo && schoolLogo.startsWith('data:image')) {
      try {
        // Strip out metadata prefix
        const base64Data = schoolLogo.replace(/^data:image\/\w+;base64,/, "");
        const logoBuffer = Buffer.from(base64Data, 'base64');
        doc.image(logoBuffer, 50, 45, { width: 60 });
        doc.x = 125;
      } catch (e) {
        console.error('Error embedding logo image in PDF, using placeholder text', e);
        drawSchoolPlaceholder(doc, primaryColor);
      }
    } else {
      drawSchoolPlaceholder(doc, primaryColor);
    }

    // School Name and Subtitle
    doc.fillColor(primaryColor)
       .fontSize(18)
       .text(schoolName.toUpperCase(), { align: 'right' })
       .fontSize(9)
       .fillColor('#6B7280')
       .text('Official Parent-Teacher Consultation Summary', { align: 'right' });
    
    doc.moveDown(1.5);
    
    // Horizontal divider rule
    doc.strokeColor(accentLine)
       .lineWidth(1)
       .moveTo(50, doc.y)
       .lineTo(545, doc.y)
       .stroke();
    
    doc.moveDown(1.5);

    // --- 2. Consultation Information Grid ---
    const gridY = doc.y;
    doc.fillColor(darkNeutral);

    // Left Column
    doc.fontSize(10).fillColor('#4B5563').text('Student Name:', 50, gridY);
    doc.fontSize(11).fillColor(darkNeutral).text(studentName, 130, gridY);

    doc.fontSize(10).fillColor('#4B5563').text('Parent/Guardian:', 50, gridY + 20);
    doc.fontSize(11).fillColor(darkNeutral).text(parentName, 130, gridY + 20);

    doc.fontSize(10).fillColor('#4B5563').text('Grade/Class:', 50, gridY + 40);
    doc.fontSize(11).fillColor(darkNeutral).text(grade, 130, gridY + 40);

    // Right Column
    doc.fontSize(10).fillColor('#4B5563').text('Consult Date:', 330, gridY);
    doc.fontSize(11).fillColor(darkNeutral).text(meetingDate, 410, gridY);

    doc.fontSize(10).fillColor('#4B5563').text('Teacher:', 330, gridY + 20);
    doc.fontSize(11).fillColor(darkNeutral).text(teacherName, 410, gridY + 20);

    doc.fontSize(10).fillColor('#4B5563').text('Meeting Tone:', 330, gridY + 40);
    doc.fontSize(11).fillColor(darkNeutral).text(sentiment === 'concern' ? 'Needs Attention' : sentiment.charAt(0).toUpperCase() + sentiment.slice(1), 410, gridY + 40);

    doc.moveDown(4);

    // Draw grid background box for the details
    doc.rect(45, gridY - 10, 505, 68)
       .strokeColor(accentLine)
       .lineWidth(1)
       .stroke();

    doc.y = gridY + 70;
    doc.moveDown(1.5);

    // --- 3. Generated Summary Section ---
    doc.fillColor(primaryColor)
       .fontSize(13)
       .text('MEETING EVALUATION & SUMMARY', { underline: false })
       .moveDown(0.5);

    doc.fillColor(darkNeutral)
       .fontSize(10.5)
       .text(generatedSummary, { align: 'justify', lineGap: 4 })
       .moveDown(1.5);

    // --- 4. Discussion & Action Plan Section ---
    doc.fillColor(primaryColor)
       .fontSize(13)
       .text('ACTION & ENGAGEMENT PLAN')
       .moveDown(0.8);

    const actionWidth = 150;
    const actionGap = 15;
    const actionStartY = doc.y;

    // Parent Action Column (X: 50)
    drawActionBox(doc, 'Parent Actions', actionItems.parent || [], 50, actionStartY, actionWidth, primaryColor, lightNeutral, darkNeutral);

    // Student Action Column (X: 50 + 150 + 15 = 215)
    drawActionBox(doc, 'Student Actions', actionItems.student || [], 215, actionStartY, actionWidth, '#0ea5e9', lightNeutral, darkNeutral);

    // Teacher Follow-up Column (X: 215 + 150 + 15 = 380)
    drawActionBox(doc, 'Teacher Follow-up', actionItems.teacher || [], 380, actionStartY, actionWidth, '#10b981', lightNeutral, darkNeutral);

    // Reposition cursor below the tallest column (estimate or hardcode spacing since we have max 4 items)
    doc.y = actionStartY + 180;
    doc.moveDown(1.5);

    // --- 5. Closing Note ---
    if (closingMessage) {
      doc.fillColor('#4B5563')
         .fontSize(9.5)
         .text(`Note: ${closingMessage}`, { oblique: true, align: 'center' })
         .moveDown(2);
    }

    // --- 6. Signatures Area ---
    const sigY = doc.y;

    // Teacher Signature
    doc.strokeColor('#9CA3AF')
       .lineWidth(0.8)
       .moveTo(70, sigY + 30)
       .lineTo(220, sigY + 30)
       .stroke();
    
    doc.fillColor(darkNeutral)
       .fontSize(9.5)
       .text(teacherName, 70, sigY + 35, { width: 150, align: 'center' })
       .fontSize(8)
       .fillColor('#6B7280')
       .text('Consulting Educator', 70, sigY + 47, { width: 150, align: 'center' });

    // Parent Signature
    doc.strokeColor('#9CA3AF')
       .lineWidth(0.8)
       .moveTo(375, sigY + 30)
       .lineTo(525, sigY + 30)
       .stroke();
    
    doc.fillColor(darkNeutral)
       .fontSize(9.5)
       .text(parentName, 375, sigY + 35, { width: 150, align: 'center' })
       .fontSize(8)
       .fillColor('#6B7280')
       .text('Parent / Guardian Signature', 375, sigY + 47, { width: 150, align: 'center' });

    // Footer
    doc.fontSize(7)
       .fillColor('#9CA3AF')
       .text('Generated electronically via ParentConnect AI. Supporting seamless parent-teacher collaborations.', 50, 770, { align: 'center' });

    doc.end();
  });
}

function drawSchoolPlaceholder(doc, primaryColor) {
  // Simple geometric icon
  doc.rect(50, 40, 24, 24)
     .fill(primaryColor);
  doc.fillColor('#FFFFFF')
     .fontSize(12)
     .text('P', 58, 46);
  doc.x = 85;
}

function drawActionBox(doc, title, items, x, y, width, headerColor, bgCol, textCol) {
  // Header background
  doc.rect(x, y, width, 20)
     .fill(headerColor);
  
  // Header title
  doc.fillColor('#FFFFFF')
     .fontSize(9.5)
     .text(title.toUpperCase(), x, y + 5, { width, align: 'center' });

  // Body container background
  doc.rect(x, y + 20, width, 130)
     .fill(bgCol);

  // Outline border
  doc.rect(x, y, width, 150)
     .strokeColor('#E5E7EB')
     .lineWidth(1)
     .stroke();

  // Print items
  doc.fillColor(textCol).fontSize(8.5);
  let itemY = y + 28;

  if (items.length === 0) {
    doc.fillColor('#9CA3AF').text('No specific tasks designated.', x + 8, itemY, { width: width - 16 });
  } else {
    items.forEach((item, index) => {
      if (itemY < y + 135) { // Ensure within box constraints
        // Bullet point text
        const cleanText = item.startsWith('•') || item.startsWith('-') ? item.substring(1).trim() : item;
        doc.fillColor(headerColor).text('•', x + 8, itemY);
        doc.fillColor(textCol).text(cleanText, x + 16, itemY, { width: width - 24, lineGap: 2 });
        itemY += Math.max(doc.heightOfString(cleanText, { width: width - 24 }) + 6, 16);
      }
    });
  }
}
