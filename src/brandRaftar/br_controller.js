import brandraftarDB from "./br_dbconfig.js";
import { sendAdminEnquiryMail, sendUserEnquiryMail } from "./br_mailer.js";
import logger from "../utils/logger.js";

const emailResultDetails = (result) => {
    if (result.status === "rejected") {
        return {
            status: result.status,
            error: result.reason?.message || String(result.reason),
        };
    }

    return {
        status: result.status,
        messageId: result.value?.messageId,
        acceptedCount: result.value?.accepted?.length,
        rejectedCount: result.value?.rejected?.length,
    };
};

const brController = {
    createEnquiry: async (req, res) => {
        try {
            const { name, email, phone, business_name, service, preferred_call_time, goal } = req.body;

            // Validate the input data
            if (!name || !email || !phone) {
                logger.warn("brandraftar.enquiry.validation_failed", {
                    missingFields: [
                        ...(!name ? ["name"] : []),
                        ...(!email ? ["email"] : []),
                        ...(!phone ? ["phone"] : []),
                    ],
                });
                return res.status(400).json({ error: 'Name, email, and phone are required.' });
            }

            const [result] = await brandraftarDB.execute(
                `insert into enquiries (name,email,phone,business_name,service,preferred_call_time,business_goal) values(?,?,?,?,?,?,?)`,
                [name, email, phone, business_name || null, service || null, preferred_call_time || null, goal || null]
            );

            if (result.affectedRows === 0) {
                logger.error("brandraftar.enquiry.insert_failed");
                return res.status(500).json({ error: 'Failed to create enquiry.' });
            }

            logger.info("brandraftar.enquiry.created", { enquiryId: result.insertId });

            // Send confirmation email

            // Emails are best-effort: booking must succeed even if SMTP fails.
            const emilPayload = { name, email, phone, business_name, service, preferred_call_time, goal, bookingId: result.insertId, };
            const [adminResult, userResult] = await Promise.allSettled([
                sendAdminEnquiryMail(emilPayload),
                sendUserEnquiryMail(emilPayload),
            ]);

            const adminEmailDetails = emailResultDetails(adminResult);
            const userEmailDetails = emailResultDetails(userResult);
            logger[adminResult.status === "rejected" ? "error" : "info"]("brandraftar.enquiry.admin_email_result", {
                enquiryId: result.insertId,
                ...adminEmailDetails,
            });
            logger[userResult.status === "rejected" ? "error" : "info"]("brandraftar.enquiry.user_email_result", {
                enquiryId: result.insertId,
                ...userEmailDetails,
            });

            return res.status(201).json({ success: true, message: 'Enquiry created successfully.' });

        }
        catch (error) {
            logger.error("brandraftar.enquiry.create_failed", { error });
            return res.status(500).json({ error: 'An error occurred while creating the enquiry.' });
        }
    }
}

export default brController;
