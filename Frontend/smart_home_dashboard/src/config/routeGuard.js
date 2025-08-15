import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { PublicRoutes } from './publicRouter';
import PageLoading from '@/components/tmp/pageLoading';

function RouteGuard({ children }) {
	const router = useRouter();
	const [loading, setLoading] = useState(true);

	useEffect(() => {

		const token = Cookies.get('smh-admin:token');
		const isAuthed = Cookies.get('isAuthed');
		
		const isPublicRoute = PublicRoutes.includes(router.pathname);

		if (isPublicRoute) {
			setLoading(false);
			return;
		}

		if (!token || !isAuthed) {
			router.replace('/login');
		} else {
			setLoading(false);
		}

	}, [router]);

	if (loading) {
		return <PageLoading full />
	}


	return children;
}


export default RouteGuard;
