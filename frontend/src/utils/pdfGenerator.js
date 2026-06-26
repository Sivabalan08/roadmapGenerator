import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateStudyPlanPDF = (data) => {
  const doc = new jsPDF();
  
  // Custom colors
  const primaryColor = [139, 92, 246]; // Violet 500
  const textColor = [51, 65, 85]; // Slate 700
  
  // Header background
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 40, 'F');
  
  // Header text
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Study Plan Document', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });
  
  // Topic
  doc.setTextColor(...textColor);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Topic Details', 20, 60);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`Target Subject: ${data.topic}`, 20, 70);
  
  // Levels Table
  doc.autoTable({
    startY: 85,
    head: [['Current Knowledge Level', 'Expected Efficiency Level']],
    body: [
      [data.level, data.efficiency]
    ],
    theme: 'grid',
    headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { halign: 'center', fontSize: 12, cellPadding: 8 },
    margin: { left: 20, right: 20 }
  });
  
  // Duration section
  const finalY = doc.lastAutoTable.finalY + 20;
  
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Time Commitment', 20, finalY);
  
  doc.autoTable({
    startY: finalY + 10,
    head: [['Months', 'Weeks', 'Days', 'Hours', 'Minutes']],
    body: [
      [
        data.duration.months || '0', 
        data.duration.weeks || '0', 
        data.duration.days || '0', 
        data.duration.hours || '0', 
        data.duration.minutes || '0'
      ]
    ],
    theme: 'striped',
    headStyles: { fillColor: [71, 85, 105], textColor: [255, 255, 255] },
    styles: { halign: 'center', fontSize: 12 },
    margin: { left: 20, right: 20 }
  });
  
  // Recommendations based on input
  const recoY = doc.lastAutoTable.finalY + 20;
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Recommendations & Strategy', 20, recoY);
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  
  let recommendations = [];
  
  if (data.level === 'Beginner') {
    recommendations.push("• Start with foundational concepts before moving to advanced topics.");
    recommendations.push("• Focus on understanding rather than memorizing.");
  } else if (data.level === 'Intermediate') {
    recommendations.push("• Identify and patch knowledge gaps in your current understanding.");
    recommendations.push("• Begin tackling more complex, practical problems.");
  } else {
    recommendations.push("• Focus on mastery and edge-cases of the topic.");
    recommendations.push("• Consider teaching others or building complex projects to solidify knowledge.");
  }
  
  if (data.efficiency === 'Low') {
    recommendations.push("• Try the Pomodoro technique (25 min study, 5 min break) to improve focus.");
    recommendations.push("• Eliminate distractions: put your phone in another room while studying.");
  } else if (data.efficiency === 'Mid') {
    recommendations.push("• Optimize your study environment to boost your current efficiency.");
  } else {
    recommendations.push("• Maintain your high efficiency by taking adequate breaks to prevent burnout.");
  }
  
  let currentY = recoY + 10;
  recommendations.forEach(rec => {
    doc.text(rec, 20, currentY);
    currentY += 8;
  });
  
  // Footer
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text('Create your own plan at Study Architect', 105, 280, { align: 'center' });
  
  // Save the PDF
  doc.save(`${data.topic.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_study_plan.pdf`);
};
