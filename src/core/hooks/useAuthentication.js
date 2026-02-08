import { useEffect, useRef } from 'react'
import { useAuth } from '../../pages/UserAuthentication'
import {
	useMeliCardMutation,
	useProfileQuery,
	useProfileUpdateMutation,
	useSelfieMutation,
} from '../services/react-query/useProfileQuery'
import { onInputValueChange } from '../utils/authHelper'
import { p2e } from '../utils/common'
import { useQueryContext } from '../contexts/query'

const useAuthentication = (active, setActiveWizard) => {
	const { authData, setAuthData } = useAuth()
	const firstAttemp = useRef(false)
	const { setToast } = useQueryContext()

	// Queries & Mutations
	const { data: profile, isFetching: fetchingProfile } = useProfileQuery()
	const { mutateAsync: updateProfile, isLoading: updatingProfile } = useProfileUpdateMutation()
	const { mutateAsync: updateMeliCard, isLoading: updatingMeli } = useMeliCardMutation()
	const { mutateAsync: updateSelfi, isLoading: updatingSelfi } = useSelfieMutation()

	// Initialize wizard step based on profile
	useEffect(() => {
		if (!profile?.email || !profile?.mobile) setActiveWizard(0)
		else if (!profile?.firstName || !profile?.lastName || !profile?.idNo) setActiveWizard(1)
		else if (!profile?.idCard) setActiveWizard(2)
		else if (!profile?.selfi) setActiveWizard(3)
		else setActiveWizard(4)

		if (profile?.email && !profile?.mobile) setAuthData({ type: '1-mode', payload: 'mobile' })
		if (!profile?.email && profile?.mobile) setAuthData({ type: '1-mode', payload: 'email' })

		if (profile && active === 1 && !firstAttemp.current) {
			firstAttemp.current = true
			setAuthData({
				type: '2-data',
				payload: {
					firstName: profile.firstName,
					lastName: profile.lastName,
					idNo: profile.idNo,
					gender: profile.gender,
					birthDate: profile.birthDate,
					phone: profile.phone,
					address: profile.address,
				},
			})
			setAuthData({
				type: '2-validation',
				payload: {
					firstName: profile?.firstName ? 'valid' : 'normal',
					lastName: profile?.lastName ? 'valid' : 'normal',
					idNo: profile?.idNo ? 'valid' : 'normal',
					zip: profile?.address?.zip ? 'valid' : 'normal',
				},
			})
		}
		// eslint-disable-next-line
	}, [profile])

	// Input change handler
	const onInputChange = (e, type = null) => {
		onInputValueChange({
			value: p2e(e?.target?.value),
			type,
			authData,
			setAuthData,
			active,
		})
	}

	// Next button handler
	const onNextClicked = async () => {
		try {
			// Step 2: personal info
			if (active === 1) {
				await updateProfile(authData.step2)
				setActiveWizard((prev) => prev + 1)
				return
			}

			// Step 3: meli card
			if (active === 2) {
				await updateMeliCard(authData.step3)
				setActiveWizard((prev) => prev + 1)
				return
			}

			// Step 4: selfie
			if (active === 3) {
				if (!authData.step4?.file) {
					setToast({
						type: 'error',
						message: 'لطفاً فایل سلفی را انتخاب کنید',
					})
					return
				}

				const formData = new FormData()
				formData.append('selfi', authData.step4.file) // اسم فیلد دقیق با بک‌اند
				await updateSelfi(formData)
				setActiveWizard((prev) => prev + 1)
				return
			}
		} catch (error) {
			console.error('Error uploading step data:', {
				status: error?.response?.status,
				data: error?.response?.data,
				message: error.message,
			})

			setToast({
				type: 'error',
				message:
					error?.response?.data?.message || 'ارسال اطلاعات انجام نشد، لطفاً دوباره تلاش کنید',
			})
		}
	}

	return {
		onInputChange,
		onNextClicked,
		loading: updatingProfile || updatingMeli || updatingSelfi || fetchingProfile,
	}
}

export default useAuthentication

// import { useEffect, useRef } from 'react'
// import { useAuth } from '../../pages/UserAuthentication'
// import { onInputValueChange, onSubmitClicked } from '../utils/authHelper'
// import {
// 	useMeliCardMutation,
// 	useProfileQuery,
// 	useProfileUpdateMutation,
// 	useSelfieMutation,
// } from '../services/react-query/useProfileQuery'
// import { p2e } from "../utils/common";
// import { useQueryContext } from "../contexts/query";

// const useAuthentication = (active, setActiveWizard) => {
// 	const { authData, setAuthData } = useAuth()
// 	const firstAttemp = useRef(false)

// 	const { data: profile, isFetching: fetchingProfile } = useProfileQuery()
// 	const { mutate: updateProfile, isLoading: updatingProfile } = useProfileUpdateMutation()
// 	const { mutate: updateMeliCard, isLoading: updatingMeli } = useMeliCardMutation()
// 	const { mutate: updateSelfi, isLoading: updatingSelfi } = useSelfieMutation()

// 	useEffect(() => {
// 		if (!profile?.email || !profile?.mobile) setActiveWizard(0)
// 		else if (
// 			!profile?.firstName ||
// 			!profile?.lastName ||
// 			// !profile?.address.zip ||
// 			!profile?.idNo
// 		)
// 			setActiveWizard(1)
// 		else if (!profile?.idCard) setActiveWizard(2)
// 		else if (!profile?.selfi) setActiveWizard(3)
// 		else setActiveWizard(4)

// 		if (profile?.email && !profile?.mobile) setAuthData({ type: '1-mode', payload: 'mobile' })
// 		if (!profile?.email && profile?.mobile) setAuthData({ type: '1-mode', payload: 'email' })

// 		if (profile && active === 1 && !firstAttemp) {
// 			firstAttemp.current = true
// 			const newState = {
// 				firstName: profile.firstName,
// 				lastName: profile.lastName,
// 				idNo: profile.idNo,
// 				gender: profile.gender,
// 				birthDate: profile.birthDate,
// 				phone: profile.phone,
// 				address: profile.address,
// 			}
// 			setAuthData({ type: '2-data', payload: newState })
// 			const newValidations = {
// 				firstName: profile?.firstName ? 'valid' : 'normal',
// 				lastName: profile?.lastName ? 'valid' : 'normal',
// 				idNo: profile?.idNo ? 'valid' : 'normal',
// 				zip: profile?.address?.zip ? 'valid' : 'normal',
// 			}
// 			setAuthData({ type: '2-validation', payload: newValidations })
// 		}
// 		// eslint-disable-next-line
// 	}, [profile])

// 	const onInputChange = (e, type = null) => {
// 		const data = { value: p2e(e?.target?.value), type, authData, setAuthData, active }
// 		onInputValueChange(data)
// 	}

// 	const { setToast } = useQueryContext()
// 	const onNextClicked = () => {

// 		onSubmitClicked({
// 				updateProfile,
// 				authData,
// 				active,
// 				updateMeliCard,
// 				updateSelfi,
// 			},
// 			setToast
// 		)
// 	}

// 	return {
// 		onInputChange,
// 		onNextClicked,
// 		loading: updatingProfile || updatingSelfi || updatingMeli || fetchingProfile,
// 	}
// }

// export default useAuthentication
