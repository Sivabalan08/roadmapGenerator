import PDFDocument from 'pdfkit';
import logger from '../utils/logger.js';

/**
 * Compiles a structured study plan JSON object into a professionally styled PDF buffer.
 * @param {object} studyPlan 
 * @returns {Promise<Buffer>} PDF binary buffer
 */
export const generateStudyPlanPDF = (studyPlan) => {
  return new Promise((resolve, reject) => {
    try {
      logger.info(`PDFService: Initiating PDF generation for "${studyPlan.topic}"`);
      
      const doc = new PDFDocument({
        margin: 50,
        size: 'A4',
        bufferPages: true, // Enable double-pass for dynamic page count footer
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => {
        resolve(Buffer.concat(buffers));
      });

      // --- Theme Palette ---
      const colors = {
        primary: '#1e293b',     // Slate 800 (Deep background and titles)
        secondary: '#0f766e',   // Teal 700 (Section lines and highlights)
        accent: '#b45309',      // Amber 700 (Key tags and alerts)
        textDark: '#334155',    // Slate 700 (Body text)
        textLight: '#64748b',   // Slate 500 (Subtitles & captions)
        bgLight: '#f8fafc',     // Slate 50 (Callout background)
        border: '#cbd5e1'       // Slate 300 (Dividers & cell borders)
      };

      // --- Title Banner ---
      doc.rect(0, 0, doc.page.width, 120).fill(colors.primary);
      
      doc.fillColor('#ffffff')
         .fontSize(22)
         .font('Helvetica-Bold')
         .text('AI PERSONALIZED STUDY PLAN', 50, 40, { characterSpacing: 0.5 });
      
      doc.fontSize(13)
         .font('Helvetica')
         .fillColor('#cbd5e1')
         .text(`Target Subject: ${studyPlan.topic}`, 50, 72);

      // --- Info Callout Grid ---
      const calloutY = 135;
      const calloutHeight = 60;
      doc.rect(50, calloutY, doc.page.width - 100, calloutHeight).fill(colors.bgLight);
      doc.rect(50, calloutY, doc.page.width - 100, calloutHeight).stroke(colors.border);

      doc.fillColor(colors.textDark).fontSize(9);
      
      // Column 1: Current Level
      doc.font('Helvetica-Bold').text('CURRENT LEVEL', 70, calloutY + 15);
      doc.font('Helvetica').fontSize(11).fillColor(colors.accent).text(studyPlan.currentLevel, 70, calloutY + 30);

      // Column 2: Target Level
      doc.fillColor(colors.textDark).fontSize(9).font('Helvetica-Bold').text('TARGET LEVEL', 230, calloutY + 15);
      doc.font('Helvetica').fontSize(11).fillColor(colors.secondary).text(studyPlan.targetLevel, 230, calloutY + 30);

      // Column 3: Duration
      doc.fillColor(colors.textDark).fontSize(9).font('Helvetica-Bold').text('DURATION', 410, calloutY + 15);
      doc.font('Helvetica').fontSize(11).fillColor(colors.primary).text(studyPlan.duration, 410, calloutY + 30);

      // Reset cursor position below info block
      doc.y = calloutY + calloutHeight + 25;

      // --- Strategic Overview Section ---
      doc.fillColor(colors.secondary)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Strategic Overview');
      
      // Accent horizontal rule
      doc.strokeColor(colors.secondary)
         .lineWidth(1.5)
         .moveTo(50, doc.y + 3)
         .lineTo(150, doc.y + 3)
         .stroke();

      doc.moveDown(1);
      
      doc.fillColor(colors.textDark)
         .fontSize(10)
         .font('Helvetica')
         .text(studyPlan.overview, { align: 'justify', lineGap: 3 });

      doc.moveDown(2);

      // --- Weekly Breakdown ---
      doc.fillColor(colors.secondary)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Weekly Syllabus & Milestones');
      
      doc.strokeColor(colors.secondary)
         .lineWidth(1.5)
         .moveTo(50, doc.y + 3)
         .lineTo(150, doc.y + 3)
         .stroke();

      doc.moveDown(1.2);

      studyPlan.weeks.forEach((week) => {
        // Safe check for page break
        if (doc.y > doc.page.height - 120) {
          doc.addPage();
        }

        // Week Focus Banner
        doc.fillColor(colors.primary)
           .fontSize(11)
           .font('Helvetica-Bold')
           .text(`Week ${week.weekNumber}: ${week.focus}`);
        
        doc.strokeColor(colors.border)
           .lineWidth(0.5)
           .moveTo(50, doc.y + 2)
           .lineTo(doc.page.width - 50, doc.y + 2)
           .stroke();

        doc.moveDown(0.8);

        week.days.forEach((day) => {
          if (doc.y > doc.page.height - 90) {
            doc.addPage();
          }

          // Day Focus header
          doc.fillColor(colors.secondary)
             .fontSize(9.5)
             .font('Helvetica-Bold')
             .text(`Day ${day.dayNumber} - ${day.title}  [Est. Hours: ${day.estimatedHours || 2}]`, 60);

          doc.moveDown(0.3);

          day.tasks.forEach((task) => {
            if (doc.y > doc.page.height - 60) {
              doc.addPage();
            }
            doc.fillColor(colors.textDark)
               .fontSize(9)
               .font('Helvetica')
               .text(`•  ${task}`, 75, doc.y, { width: doc.page.width - 125, lineGap: 2 });
            doc.moveDown(0.2);
          });
          doc.moveDown(0.5);
        });
        doc.moveDown(1);
      });

      // --- Resources Section ---
      if (doc.y > doc.page.height - 150) {
        doc.addPage();
      } else {
        doc.moveDown(1.5);
      }

      doc.fillColor(colors.secondary)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Recommended Study Resources');
      
      doc.strokeColor(colors.secondary)
         .lineWidth(1.5)
         .moveTo(50, doc.y + 3)
         .lineTo(150, doc.y + 3)
         .stroke();

      doc.moveDown(1);

      studyPlan.resources.forEach((resource) => {
        if (doc.y > doc.page.height - 70) {
          doc.addPage();
        }
        
        doc.fillColor(colors.primary)
           .fontSize(9.5)
           .font('Helvetica-Bold')
           .text(`[${resource.category}] `, { continued: true })
           .fillColor(colors.textDark)
           .font('Helvetica')
           .text(`${resource.name}   `, { continued: true })
           .fillColor(colors.secondary)
           .font('Helvetica-Oblique')
           .text(`(${resource.url || 'N/A'})`);
        
        doc.moveDown(0.5);
      });

      // --- Tips Section ---
      if (doc.y > doc.page.height - 150) {
        doc.addPage();
      } else {
        doc.moveDown(1.5);
      }

      doc.fillColor(colors.secondary)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('Key Tips & Recommendations');
      
      doc.strokeColor(colors.secondary)
         .lineWidth(1.5)
         .moveTo(50, doc.y + 3)
         .lineTo(150, doc.y + 3)
         .stroke();

      doc.moveDown(1);

      studyPlan.tips.forEach((tip) => {
        if (doc.y > doc.page.height - 70) {
          doc.addPage();
        }
        doc.fillColor(colors.textDark)
           .fontSize(9.5)
           .font('Helvetica')
           .text(`✔  ${tip}`, { lineGap: 3 });
        doc.moveDown(0.5);
      });

      // --- Double Pass Loop for Footer Page Numbers ---
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);

        // Header branding bar on page 2+
        if (i > 0) {
          doc.rect(0, 0, doc.page.width, 25).fill(colors.primary);
          doc.fillColor('#cbd5e1')
             .fontSize(8)
             .font('Helvetica-Bold')
             .text(`STUDY PLAN: ${studyPlan.topic.toUpperCase()}`, 50, 9);
        }

        // Draw Divider Line for Footer
        doc.strokeColor(colors.border)
           .lineWidth(0.5)
           .moveTo(50, doc.page.height - 50)
           .lineTo(doc.page.width - 50, doc.page.height - 50)
           .stroke();

        // Footer Content
        doc.fillColor(colors.textLight)
           .fontSize(8)
           .font('Helvetica')
           .text('AI-Generated Study Planner Assistant', 50, doc.page.height - 40, { align: 'left' });

        doc.text(`Page ${i + 1} of ${range.count}`, doc.page.width - 150, doc.page.height - 40, { align: 'right', width: 100 });
      }

      doc.end();
    } catch (error) {
      logger.error('PDFService: Failed generating document:', error);
      reject(error);
    }
  });
};

export default {
  generateStudyPlanPDF
};
