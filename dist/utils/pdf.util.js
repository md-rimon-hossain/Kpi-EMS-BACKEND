"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VacationPDFService = void 0;
const pdfkit_1 = __importDefault(require("pdfkit"));
class VacationPDFService {
    static generateApprovalLetter(vacation, res) {
        const doc = new pdfkit_1.default({
            size: 'A4',
            margins: { top: 50, bottom: 50, left: 50, right: 50 },
        });
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=vacation-approval-${vacation._id}.pdf`);
        // Pipe the PDF to response
        doc.pipe(res);
        // Header with Logo placeholder and Institute name
        doc
            .fontSize(22)
            .font('Helvetica-Bold')
            .fillColor('#1e40af')
            .text('কুষ্টিয়া পলিটেকনিক ইনস্টিটিউট', { align: 'center' })
            .fontSize(18)
            .fillColor('#1e40af')
            .text('Kushtia Polytechnic Institute', { align: 'center' })
            .fontSize(11)
            .fillColor('#6b7280')
            .text('Kushtia-7000, Bangladesh', { align: 'center' })
            .text('Phone: +880-123-456789 | Email: info@kpi.edu.bd', {
            align: 'center',
        })
            .moveDown(0.3)
            .fontSize(13)
            .fillColor('#374151')
            .font('Helvetica-Bold')
            .text('VACATION MANAGEMENT SYSTEM', { align: 'center' })
            .font('Helvetica')
            .fontSize(11)
            .text('Employee Management System', { align: 'center' })
            .moveDown(0.5);
        // Line separator
        doc
            .moveTo(50, doc.y)
            .lineTo(545, doc.y)
            .strokeColor('#3b82f6')
            .lineWidth(2)
            .stroke()
            .moveDown(1);
        // Document Title
        doc
            .fontSize(18)
            .font('Helvetica-Bold')
            .fillColor('#1f2937')
            .text('VACATION APPROVAL LETTER', { align: 'center' })
            .moveDown(0.5);
        // Reference Number and Date
        const refNumber = `KPI/EMS/${new Date().getFullYear()}/${vacation._id
            .toString()
            .slice(-6)
            .toUpperCase()}`;
        doc
            .fontSize(10)
            .font('Helvetica')
            .fillColor('#6b7280')
            .text(`Reference No: ${refNumber}`, { align: 'right' })
            .text(`Issue Date: ${new Date().toLocaleDateString('en-GB')}`, {
            align: 'right',
        })
            .moveDown(1.5);
        // Employee Information Section
        doc
            .fontSize(14)
            .font('Helvetica-Bold')
            .fillColor('#1f2937')
            .text('Employee Information')
            .moveDown(0.5);
        const employee = vacation.employee;
        const employeeInfo = [
            { label: 'Name', value: employee.name },
            {
                label: 'Employee ID',
                value: employee._id.toString().slice(-8).toUpperCase(),
            },
            { label: 'Email', value: employee.email },
            { label: 'Phone', value: employee.phone || 'N/A' },
            { label: 'Department', value: vacation.department?.name || 'N/A' },
            {
                label: 'Position',
                value: employee.position ||
                    employee.jobTitle ||
                    employee.role.replace(/_/g, ' ').toUpperCase(),
            },
            {
                label: 'Employment Status',
                value: employee.employmentStatus?.replace(/_/g, ' ').toUpperCase() || 'N/A',
            },
        ];
        doc.fontSize(11).font('Helvetica');
        employeeInfo.forEach(({ label, value }) => {
            doc
                .fillColor('#374151')
                .text(`${label}: `, { continued: true })
                .fillColor('#1f2937')
                .font('Helvetica-Bold')
                .text(value)
                .font('Helvetica')
                .moveDown(0.3);
        });
        doc.moveDown(1);
        // Vacation Details Section
        doc
            .fontSize(14)
            .font('Helvetica-Bold')
            .fillColor('#1f2937')
            .text('Vacation Details')
            .moveDown(0.5);
        const vacationInfo = [
            {
                label: 'Vacation Type',
                value: vacation.vacationType.replace(/_/g, ' ').toUpperCase(),
            },
            {
                label: 'Start Date',
                value: new Date(vacation.startDate).toLocaleDateString('en-GB'),
            },
            {
                label: 'End Date',
                value: new Date(vacation.endDate).toLocaleDateString('en-GB'),
            },
            { label: 'Total Days', value: vacation.totalDays.toString() },
            { label: 'Working Days', value: vacation.workingDays.toString() },
            { label: 'Reason', value: vacation.reason },
            {
                label: 'Status',
                value: vacation.status.replace(/_/g, ' ').toUpperCase(),
            },
        ];
        doc.fontSize(11).font('Helvetica');
        vacationInfo.forEach(({ label, value }) => {
            const isReason = label === 'Reason';
            doc
                .fillColor('#374151')
                .text(`${label}: `, { continued: !isReason })
                .fillColor('#1f2937')
                .font('Helvetica-Bold');
            if (isReason) {
                doc.text(value, { width: 495 });
            }
            else {
                doc.text(value);
            }
            doc.font('Helvetica').moveDown(0.3);
        });
        doc.moveDown(1);
        // Approval Information Section
        doc
            .fontSize(14)
            .font('Helvetica-Bold')
            .fillColor('#1f2937')
            .text('Approval Information')
            .moveDown(0.5);
        // Chief Instructor Approval
        if (vacation.reviewedByChief) {
            doc
                .fontSize(11)
                .font('Helvetica')
                .fillColor('#374151')
                .text('Reviewed by Chief Instructor: ', { continued: true })
                .fillColor('#1f2937')
                .font('Helvetica-Bold')
                .text(vacation.reviewedByChief.name)
                .font('Helvetica')
                .moveDown(0.2);
            if (vacation.chiefReviewDate) {
                doc
                    .fillColor('#6b7280')
                    .text(`Review Date: ${new Date(vacation.chiefReviewDate).toLocaleDateString('en-GB')}`)
                    .moveDown(0.2);
            }
            if (vacation.chiefRemarks) {
                doc
                    .fillColor('#374151')
                    .text('Chief Remarks: ', { continued: true })
                    .fillColor('#1f2937')
                    .font('Helvetica-Bold')
                    .text(vacation.chiefRemarks, { width: 495 })
                    .font('Helvetica')
                    .moveDown(0.5);
            }
        }
        // Principal Approval
        if (vacation.reviewedByPrincipal) {
            doc
                .fontSize(11)
                .font('Helvetica')
                .fillColor('#374151')
                .text('Approved by Principal: ', { continued: true })
                .fillColor('#1f2937')
                .font('Helvetica-Bold')
                .text(vacation.reviewedByPrincipal.name)
                .font('Helvetica')
                .moveDown(0.2);
            if (vacation.principalReviewDate) {
                doc
                    .fillColor('#6b7280')
                    .text(`Approval Date: ${new Date(vacation.principalReviewDate).toLocaleDateString('en-GB')}`)
                    .moveDown(0.2);
            }
            if (vacation.principalRemarks) {
                doc
                    .fillColor('#374151')
                    .text('Principal Remarks: ', { continued: true })
                    .fillColor('#1f2937')
                    .font('Helvetica-Bold')
                    .text(vacation.principalRemarks, { width: 495 })
                    .font('Helvetica')
                    .moveDown(1);
            }
        }
        doc.moveDown(2);
        // Signature Section
        const signatureY = doc.y;
        // Chief Instructor Signature
        doc
            .fontSize(10)
            .font('Helvetica')
            .fillColor('#374151')
            .text('_________________', 100, signatureY)
            .text('Chief Instructor', 100, signatureY + 20, {
            width: 150,
            align: 'center',
        })
            .text('Signature & Date', 100, signatureY + 35, {
            width: 150,
            align: 'center',
        });
        // Principal Signature
        doc
            .text('_________________', 395, signatureY)
            .text('Principal', 395, signatureY + 20, { width: 150, align: 'center' })
            .text('Signature & Date', 395, signatureY + 35, {
            width: 150,
            align: 'center',
        });
        // Footer with institute address and note
        const footerY = 720;
        doc
            .moveTo(50, footerY)
            .lineTo(545, footerY)
            .strokeColor('#e5e7eb')
            .lineWidth(1)
            .stroke();
        doc
            .fontSize(8)
            .fillColor('#9ca3af')
            .text('This is an electronically generated document from the KPI EMS system.', 50, footerY + 10, { align: 'center', width: 495 })
            .text(`Generated on: ${new Date().toLocaleString('en-GB', {
            timeZone: 'Asia/Dhaka',
        })}`, 50, footerY + 25, { align: 'center', width: 495 })
            .fontSize(9)
            .fillColor('#6b7280')
            .text('Kushtia Polytechnic Institute', 50, footerY + 42, {
            align: 'center',
            width: 495,
        })
            .fontSize(7)
            .fillColor('#9ca3af')
            .text('Address: Kushtia-7000, Bangladesh | Phone: +880-123-456789 | Web: www.kpi.edu.bd', 50, footerY + 55, { align: 'center', width: 495 })
            .text('---', 50, footerY + 68, { align: 'center', width: 495 })
            .fontSize(6)
            .fillColor('#d1d5db')
            .text('For official use only. This document contains confidential information.', 50, footerY + 78, { align: 'center', width: 495 });
        // Finalize PDF
        doc.end();
    }
    static generateVacationSummaryReport(user, vacations, res) {
        const doc = new pdfkit_1.default({
            size: 'A4',
            margins: { top: 50, bottom: 50, left: 50, right: 50 },
        });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=vacation-summary-${user._id}.pdf`);
        doc.pipe(res);
        // Header
        doc
            .fontSize(20)
            .font('Helvetica-Bold')
            .fillColor('#1e40af')
            .text('Kushtia Polytechnic Institute', { align: 'center' })
            .fontSize(12)
            .fillColor('#374151')
            .text('Vacation Summary Report', { align: 'center' })
            .moveDown(1);
        // Line separator
        doc
            .moveTo(50, doc.y)
            .lineTo(545, doc.y)
            .strokeColor('#3b82f6')
            .lineWidth(2)
            .stroke()
            .moveDown(1);
        // Employee Info
        doc
            .fontSize(12)
            .font('Helvetica-Bold')
            .fillColor('#1f2937')
            .text(`Employee: ${user.name}`)
            .font('Helvetica')
            .fontSize(10)
            .text(`Email: ${user.email}`)
            .text(`Vacation Balance: ${user.vacationBalance} days`)
            .text(`Report Generated: ${new Date().toLocaleString('en-GB')}`)
            .moveDown(1);
        // Vacation list
        doc
            .fontSize(14)
            .font('Helvetica-Bold')
            .text('Vacation History')
            .moveDown(0.5);
        if (vacations.length === 0) {
            doc
                .fontSize(10)
                .font('Helvetica')
                .fillColor('#6b7280')
                .text('No vacation records found.');
        }
        else {
            vacations.forEach((vacation, index) => {
                doc
                    .fontSize(11)
                    .font('Helvetica-Bold')
                    .fillColor('#1f2937')
                    .text(`${index + 1}. ${vacation.vacationType.toUpperCase()}`)
                    .font('Helvetica')
                    .fontSize(10)
                    .fillColor('#374151')
                    .text(`   Period: ${new Date(vacation.startDate).toLocaleDateString('en-GB')} to ${new Date(vacation.endDate).toLocaleDateString('en-GB')}`)
                    .text(`   Days: ${vacation.workingDays} working days`)
                    .text(`   Status: ${vacation.status.replace(/_/g, ' ').toUpperCase()}`)
                    .moveDown(0.5);
            });
        }
        // Footer
        doc
            .fontSize(8)
            .fillColor('#9ca3af')
            .text('Kushtia Polytechnic Institute - Employee Management System', 50, 780, { align: 'center', width: 495 });
        doc.end();
    }
}
exports.VacationPDFService = VacationPDFService;
//# sourceMappingURL=pdf.util.js.map