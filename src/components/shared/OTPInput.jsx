import { useRef } from "react"

const OTPInput = ({otp, setOtp}) => {
	const inputsRef = useRef([])

	const handleChange = (index, e) => {
		const value = e.target.value
		if (!/^[0-9]?$/.test(value)) return

		const newOtp = [...otp]
		newOtp[index] = value
		setOtp(newOtp)

		if (value && index < otp.length - 1) {
			inputsRef.current[index + 1].focus()
		}
	}

	const handleKeyDown = (index, e) => {
		if (e.key === "Backspace" && !otp[index] && index > 0) {
			inputsRef.current[index - 1].focus()
		}
	}

	const handlePaste = (e) => {
		e.preventDefault()
		const pastedData = e.clipboardData.getData("text").slice(0, otp.length)
		if (/^\d+$/.test(pastedData)) {
			setOtp(pastedData.split(""))
			inputsRef.current[otp.length - 1].focus()
		}
	}

	return (
		<div className="flex items-center justify-center gap-3">
			{otp.map((digit, index) => (
				<input
					key={index}
					ref={(el) => (inputsRef.current[index] = el)}
					type="text"
					maxLength="1"
					className="w-14 h-14 text-center text-2xl font-semibold bg-background border border-border rounded-lg outline-none focus:bg-secondary focus:border-secondary-border focus:ring-2 focus:ring-secondary-border"
					value={digit}
					onChange={(e) => handleChange(index, e)}
					onKeyDown={(e) => handleKeyDown(index, e)}
					onPaste={handlePaste}
				/>
			))}
		</div>
	)
}

export default OTPInput
