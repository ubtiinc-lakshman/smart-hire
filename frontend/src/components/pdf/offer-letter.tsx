"use client";
// Main Offer Letter Compo
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  Image,
} from "@react-pdf/renderer";

// Create styles
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 10,
    fontFamily: "Helvetica",
    lineHeight: 1.4,
  },
  headerRight: {
    textAlign: "right",
    color: "grey",
    width: 100,
    height: 30,
    alignSelf: "flex-end",
    display: "flex",
  },
  headerLeft: {
    textAlign: "left",
    color: "grey",
    width: 100,
    height: 20,
    alignSelf: "flex-start",
    display: "flex",
  },
  date: {
    marginBottom: 20,
  },
  addressBlock: {
    marginBottom: 20,
  },
  section: {
    marginBottom: 15,
  },
  heading: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 15,
  },
  boldText: {
    fontWeight: "bold",
  },
  table: {
    display: "table",
    width: "auto",
    borderStyle: "solid",
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  tableRow: {
    margin: "auto",
    flexDirection: "row",
  },
  tableCol: {
    width: "25%",
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  tableCell: {
    margin: "auto",
    marginTop: 5,
    marginBottom: 5,
    fontSize: 8,
    padding: 5,
  },
  confidentialCell: {
    backgroundColor: "#f0f0f0",
    padding: 10,
    textAlign: "center",
    fontWeight: "bold",
  },
  compensationHeader: {
    backgroundColor: "#e0e0e0",
    padding: 8,
    fontWeight: "bold",
    textAlign: "center",
  },
  underline: {
    textDecoration: "underline",
  },
  signatureSection: {
    marginTop: 30,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  acceptedSection: {
    marginTop: 50,
  },
});

const OfferLetterPDF = ({ employeeData = {}, companyData = {} }) => {
  const {
    employeeName = "<<Employee Name>>",
    address = "<<Address>>",
    designation = "<<Designation>>",
    doj = "<<DOJ>>",
    ctc = "<<CTC>>",
    ctcInWords = "<<CTC in words>>",
    compensationDetails = {},
  } = employeeData;

  const {
    companyName = "Unlimited Innovations India Private Limited",
    hrManager = "Anushashri A D",
    hrTitle = "Senior Manager - Human Resources",
  } = companyData;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Date */}
        <View>
          <Image src="/offer-header-logo.jpg" style={styles.headerRight} />
        </View>
        <Text style={styles.date}>{new Date().toLocaleDateString()}</Text>

        {/* Employee Address */}
        <View style={styles.addressBlock}>
          <Text>{employeeName}</Text>
          <Text>{address}</Text>
        </View>

        {/* Dear Employee */}
        <View style={styles.section}>
          <Text style={styles.heading}>Dear {employeeName},</Text>
          <Text>
            We are pleased to offer you the position of{" "}
            <Text style={styles.boldText}>{designation} </Text>with{" "}
            <Text style={styles.boldText}>{companyName}</Text>. We believe your
            skills and experience align perfectly with our team, and we're
            excited about the impact you'll have on this role.
          </Text>
        </View>

        {/* Start Date */}
        <View style={styles.section}>
          <Text style={styles.heading}>Start Date:</Text>
          <Text>
            Your employment with {companyName} will commence on{" "}
            <Text style={styles.boldText}>{doj}</Text>, subject to the
            successful completion of any pre-employment requirements.
          </Text>
        </View>

        {/* Acceptance */}
        <View style={styles.section}>
          <Text style={styles.heading}>Acceptance:</Text>
          <Text>
            I, _________________________ accept the terms of this offer.
          </Text>
          <Text>Signature,</Text>
        </View>

        {/* Compensation Structure */}
        <View style={styles.section} break>
          <Text style={styles.heading}>
            Name: {employeeName} COMPENSATION STRUCTURE DETAILS
          </Text>

          {/* Compensation Table */}
          <View style={styles.table}>
            {/* Confidential Header */}
            <View style={styles.tableRow}>
              <View style={[styles.tableCol, { width: "100%" }]}>
                <Text style={[styles.tableCell, styles.confidentialCell]}>
                  Private & Confidential
                </Text>
              </View>
            </View>

            {/* Compensation Package Header */}
            <View style={styles.tableRow}>
              <View style={[styles.tableCol, { width: "100%" }]}>
                <Text style={[styles.tableCell, styles.compensationHeader]}>
                  Compensation Package
                </Text>
              </View>
            </View>

            {/* Employee Details Rows */}
            <View style={styles.tableRow}>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>Employee Name</Text>
              </View>
              <View style={[styles.tableCol, { width: "75%" }]}>
                <Text style={styles.tableCell}>{employeeName}</Text>
              </View>
            </View>

            <View style={styles.tableRow}>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>Title</Text>
              </View>
              <View style={[styles.tableCol, { width: "75%" }]}>
                <Text style={styles.tableCell}>{designation}</Text>
              </View>
            </View>

            <View style={styles.tableRow}>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>Date of Joining</Text>
              </View>
              <View style={[styles.tableCol, { width: "75%" }]}>
                <Text style={styles.tableCell}>{doj}</Text>
              </View>
            </View>

            {/* Add more table rows for compensation details */}
            <View style={styles.tableRow}>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>Gross Base Salary (A+B)</Text>
              </View>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}></Text>
              </View>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}></Text>
              </View>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}></Text>
              </View>
            </View>

            {/* Continue with all other table rows... */}
          </View>
        </View>

        {/* Compensation Package Details */}
        <View style={styles.section}>
          <Text style={[styles.heading, styles.underline]}>
            1. Compensation Package
          </Text>
          <Text>
            The Employee will be entitled to gross annual compensation, and
            various benefits, perquisites, reimbursements and other statutory
            payments, as set out in Schedule I to this Agreement ("Compensation
            Package") subject to the usual deductions for tax and the Company's
            and Employee's contributions towards provident fund and other
            applicable employee-related funds/benefits normally to be
            withheld/deducted by a Company in India.
          </Text>
          <Text>
            The gross monthly salary that the Employee is entitled to for a
            specific month shall be paid to the Employee on the last working day
            of every month after deduction of the relevant amount of tax and
            other statutory contributions towards provident fund, etc. in
            accordance with all applicable laws. The Company shall not be
            responsible for any decrease in the Compensation Package to the
            Employee owing to any increase in the rates of taxation, and the
            Employee shall accept any decrease thereof.
          </Text>
          <Text style={styles.boldText}>
            INR {ctc}/- (INR {ctcInWords} Only) per year total compensation
            package.
          </Text>
        </View>

        {/* Benefits */}
        <View style={styles.section}>
          <Text style={[styles.heading, styles.underline]}>2. Benefits</Text>
          <Text style={styles.heading}>Benefits Leave Benefits:</Text>
          <Text>
            The Employee shall be entitled to avail of 12 days in a year with
            pay as casual holiday. After completing one year of continuous
            service, the Employee shall be entitled to 10 days leave in a year
            as earned leave. The Company, at its discretion, shall sanction all
            earned leave after intimation by the Employee to the management of
            the Company, at least one week in advance.
          </Text>
        </View>
        <View style={styles.section}>
          <Text style={[styles.heading, styles.underline]}>
            3. Hours of work
          </Text>
          <Text>
            The Employee will be required to put in a minimum of 45 hours of
            work in a week in accordance with the Employee Handbook/Policy as
            may be framed by the company from time to time.
          </Text>
        </View>
        <View style={styles.section} break>
          <Text style={[styles.heading, styles.underline]}>
            4. Confidentiality and Secrecy
          </Text>
          <Text>
            Company Confidential Information. Employee agrees to always maintain
            the highest degree of secrecy and keep as confidential the strategy,
            names of fellow employees, business lines, equipment, products,
            intellectual property, records, documents and such other information
            relating to the business of the Company which may be known to the
            Employee or confided in the Employee by any means and the Employee
            will use such strategy, names of fellow employees, business lines,
            equipment, products, intellectual property, records, documents,
            business plans, corporate strategies, communication plans,
            automation plans, documentation records, reports, compilations,
            technical and other commercial aspects of the business, clientele
            list and other trade secrets of the Company, or of any of its
            associates, affiliates, business partners, clients and/or principals
            and information only in a duly authorized manner and in the interest
            of the Company. The Employee shall act in due diligence not to
            divulge any client information or professional secrets of the
            Company. Infringement of this condition will render the Employee
            liable to summary dismissal and / or prosecution.
          </Text>
          <Text style={{ marginTop: 2 }}>
            The Employee shall not at any time after leaving the employment of
            the Company, for any reason, disclose or permit to be disclosed to
            any person, firm, company or other entity any confidential
            information or trade secrets relating to or belonging to the Company
            or to other companies and / or affiliates of the Company. The
            Employee shall not anywhere, at any time after termination of
            services or employment with the Company, either personally or
            through agents, friends or relatives, directly or indirectly,
            represent himself/herself as being connected to or interested in any
            way in the business of the Company. In the event of breach of any of
            the conditions mentioned above, the Company shall be entitled to
            injunctive relief and / or specific performance to enforce the
            above–mentioned conditions.
          </Text>
          <Text style={{ marginTop: 2 }}>
            Protected Information. Employee acknowledges that during the course
            of employee’s employment with the Company, employee may have access
            to certain information of the Company’s customers which is highly
            confidential and subject to special legal protection. Therefore, in
            addition to complying with the provisions of Section 11.1 above,
            employee agrees to comply with, and abide by, all of the Company’s
            policies and procedures, as modified from time to time, including
            without limitation those policies and procedures which:
          </Text>
          <View style={{ flexDirection: "column", width: 400 }}>
            <View style={{ flexDirection: "row", marginBottom: 4 }}>
              <Text style={{ marginHorizontal: 8 }}>•</Text>
              <Text>
                set forth requirements for the appropriate use and disclosure of
                protected information,
              </Text>
            </View>
            <View style={{ flexDirection: "row", marginBottom: 4 }}>
              <Text style={{ marginHorizontal: 8 }}>•</Text>
              <Text>
                require compliance with administrative, physical, and technical
                safeguards to protect the confidentiality, integrity, and
                availability of protected information,
              </Text>
            </View>
            <View style={{ flexDirection: "row", marginBottom: 4 }}>
              <Text style={{ marginHorizontal: 8 }}>•</Text>
              <Text>
                require reporting of any improper uses and disclosures of
                protected information, or security breaches involving protected
                information of which employee becomes aware, and establish
                clearance procedures, access controls, and supervision
                requirements.
              </Text>
            </View>
          </View>
          <Text style={{ marginTop: 2 }}>
            During the term of this agreement, employee shall not use or
            disclose protected information except in compliance with the
            Company’s policies and procedures as then in effect that governs the
            appropriate use and disclosure of Protected Information.
          </Text>
        </View>
        <View style={styles.section}>
          <Text style={[styles.heading, styles.underline]}>5. Probation</Text>
          <Text>
            The Employee will initially be on probation for a period of 6 months
            from the actual date of joining the Company and will continue to be
            so unless and until the Employee is expressly confirmed (in writing)
            in the regular service of the Company.
          </Text>
          <Text style={{ marginTop: 2 }}>
            During the probationary period, the Employee’s services are liable
            to be terminated at any time, without any notice or assigning of any
            reasons thereof and at the sole discretion of the Company. On such
            termination, the Company will pay the Employee 30 days’ severance/
            goodwill salary.
          </Text>
          <Text style={{ marginTop: 2 }}>
            During the probationary period the Employee’s performance will be
            thoroughly assessed and evaluated by his/her superiors and only on
            satisfactory completion of the initial or extended probationary
            period will the Employee be confirmed in the regular service of the
            Company.
          </Text>
        </View>
        <View style={styles.section}>
          <Text style={[styles.heading, styles.underline]}>6. Termination</Text>
          <Text>
            Termination for Convenience. The Employee’s employment may be
            terminated at any point of time by the Company for its own
            convenience by giving the Employee 1 months’ written notice, or by
            payment of salary in lieu of such notice. Such termination will be
            entirely at the discretion of the Company, and the Company is not
            obligated to provide any reasons to the Employee for the
            termination.
          </Text>
          <Text style={{ marginTop: 2 }}>
            Termination by Employee: The Employee may resign from the employment
            of the Company at any time by issuing 60 working days as notice
            period to the Company. In the event of such a resignation, the
            Company shall pay the Employee salary and benefits until the date of
            such resignation or termination of the said employment. In the event
            the Employee does not issue notice he / she shall pay the Company
            liquidated damages in lieu of short notice period. No leave is
            allowed during the notice period, in case of absence the notice
            period will be extended for the number of days leave taken.
          </Text>
        </View>
        <View style={styles.section}>
          <Text style={[styles.heading, styles.underline]}>
            7. Place of work
          </Text>
          <Text>
            The Employee will at present report to the Chennai office of the
            Company. The Company may, after giving the Employee reasonable
            notice, transfer or assign the Employee’s services to any place of
            business of the Company, which may subsequently be acquired or
            established, in any part of India or abroad.
          </Text>
          <Text style={{ marginTop: 2 }}>
            The Company may also depute the Employee to any work or assign the
            Employees services to any affiliate, associate company, branch
            office, joint venture, subsidiary or other companies, concerns,
            organizations or firms with whom the Company may make any such
            arrangement or agreement. The Employee may also be required on a
            temporary basis to work at any client premises based in India or
            overseas
          </Text>
        </View>
        <View style={styles.section}>
          <Text style={[styles.heading, styles.underline]}>
            8. Background Check and Verification
          </Text>
          <Text>
            The appointment of the Employee is subject to satisfactory
            background check of the Employee’s character, antecedents,
            testimonials and references. The appointment is also based on the
            details provided by the Employee in his resume and information
            provided by the Employee. If at any time, any information or detail
            given by the Employee is found incorrect or false; the Employee’s
            services will be liable for termination without any notice, salary
            in lieu of notice or compensation.
          </Text>
        </View>
        {/* Signature Section */}
        <View style={styles.signatureSection}>
          <View>
            <Text>For {companyName},</Text>
            <Text style={styles.boldText}>{hrManager}</Text>
            <Text>{hrTitle}</Text>
          </View>
        </View>

        {/* Accepted Section */}
        <View style={styles.acceptedSection}>
          <Text>
            Accepted: _________________________ Date: _________________________
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default OfferLetterPDF;
