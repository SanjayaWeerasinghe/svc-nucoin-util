
const InfoMessages = {
	AUTH: {
		REGISTER_SUCCESSFULLY: (email, phone) => `Registered Successfully.We have sent the verification OTP code.Please check your Email:${email} or Phone:${phone} and verify the otp code`,
		REGISTER_SUCCESSFULLY_WITHOUT_OTP: `You registered Successfully`,
		LOGIN_MESSAGE: "Login Successfully",
		TOKEN_VALID: (token) => `Token ${token} is valid.`,
		RESEND_OTP: `OTP code send again`,
		VERIFY_MESSAGE: "Your account is successfully verfied",
		REGISTER_WITH_EMAIL_MESSAGE: "Registered Successfully.We have sent you OTP code to verify email.Please check your email",
		REGISTER_WITH_PHONE_MESSAGE: "Registered Successfully.We have sent you OTP code to verify phone.Please check your phone number",
		SEND_VERIFICATION_CODE_EMAIL: `We have sent you a verification code.Check your email`,
		SEND_VERIFICATION_CODE_PHONE: `We have sent you a verification code.Check your phone`,
		PASSWORD_MISMATCH: `Password and confirm password not match`,
		LOGIN_SUCCESSFULLY_OTP: (email, phone) => `We have sent the verification OTP code.Please check your Email:${email} or Phone:${phone} and verify the otp code`,
		USER_NAME_SEND_SUCCESSFULLY: (value, valu1) => `We've sent you a ${value} in your ${valu1}.`,
		FOGET_PASSWORD_OTP_SEND_SUCCESSFULLY: (value) => `We've sent you a otpCode in your ${value}.`,


	},

	KYC: {
		KYC_PROCESS_NOT_STARTED: "KYC Process not started",
		KYC_PROCESS_STARTED: "KYC Process started"
	},
	MINER: {
		RECEIVER_EMAIL_FOR_WALLET_REGISTRATION_SUCCESS: "We receiver your email we will reply you soon.Thanks",
		ALREADY_ACTIVE_FOR_MINER_REGISTRATION: "This user is already active to register as a miner",
		ACTIVATE_AS_MINER_REGISTERED_SUCCESSS: "We successfully activate the miner and email is also send to user and you can also check your email for confirmation of activation"
	},
	// WALLET:{
	// 	KYC_PROCESS_NOT_STARTED:"KYC Process not started",
	// 	KYC_PROCESS_STARTED:"KYC Process started"
	// },

	GENERIC: {
		// 	ITEM_DELETE_SUCCESSFULLY: (value: string) => `${value} deleted successfully.`,
		ITEM_UPDATED_SUCCESSFULLY: (value) => `${value} updated successfully.`,
		// 	RECORD_UPDATED_SUCCESSFULLY: (status: string) => `${status} updated successfully.`,
		// 	ITEM_UPDATED_SUCCESSFULLY_ATTRIBUTE: (key: string, id: string, attribute: string) =>
		// 		`Attribute ${attribute} of ${key} Item with id: ${id} updated successfully.`,
		ITEM_CREATED_SUCCESSFULLY: (key) => `${key} is created successfully.`,
		ITEM_GET_SUCCESSFULLY: (key) => `${key} get successfully.`,
		// 	FETCH_DATA_SUCCESSFULLY: (data: string) => `${data} fetched successfully.`,
		// 	IMAGE_UPLOAD_SUCCESSFULLY: (status: string) => `${status} picture update successfully.`,
		// 	OPERATION_SUCCESSFUL: (module: string) => `Operation is successfully carried out ${module}`,
		// },
		// TIMELINE: {
		// 	POST_SUCCESSFULLY_CREATED: `Your post is created successfully`,
		// 	FOLLOW_SUCCESSFULLY: (name: string) => `You successfully follow ${name}`,
		// 	FETCH_USER_TIMELINE_POST_SUCCESSFULLY: ` Fetched user timeline posts successfully.`,
		// 	POST_DELETE_SUCCESSFULLY: (key: string) => `The ${key} deleted successfully.`,
		// 	COMMENT_ON_POST_SUCCESSFULLY: `Your comment is posted`,
		// 	ACTION_POSTED_SUCCESSFULLY: (action: string, state: string) => `${action} ${state}`,
		// 	POST_SUCCESSFULLY_SHARED: `Your post shared successfully`,
		// 	POST_APPROVED_SUCCESS: "Operation successfully done",
		// 	PAGE_POST_APPROVED_SUCCESS: "You approved the post",
		// 	PAGE_POST_APPROVED_DENIED: "You denied the post approval",
	},
	// FRIEND: {
	// 	FRIEND_REQUEST_SEND_SUCCESS: "Friend request send successfully",
	// 	FRIEND_REQUEST_ACCEPTED: "You accepted the friend request",
	// 	DECLINE_REQUEST_ACCEPTED: "You decline the friend request",
	// 	WITHDRAW_REQUEST_ACCEPTED: "You withdraw from request successfully",
	// 	UNFRIEND_USER: "You successfully unfriend the user",
	// },

	// PAGE: {
	// 	POST_SUCCESSFULLY_CREATED: `Your page is created successfully`,
	// },
	// PROFILE: {
	// 	UPDATE_PHONE_MESSAGE: "Phone updated Successfully.We have sent you OTP code to verify phone.Please check your phone number",
	// 	UPDATE_EMAIL_MESSAGE: "Email updated Successfully.We have sent you OTP code to verify email.Please check your email",
	// 	RESEND_OTP: "Otp code send again",
	// },
	// ACTIVITY_LOG: {
	// 	ACTIVITY_LOG_SUCCESSFULLY_CREATED: "You activity is stored in the DB",
	// },
}

export default InfoMessages
