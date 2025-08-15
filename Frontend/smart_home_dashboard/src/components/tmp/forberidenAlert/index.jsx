import Swal from 'sweetalert2'
import cookies from 'js-cookie';
import { useTranslation } from 'next-i18next';

export const ForberidenAlert = () => {
    const { t } = useTranslation('home');

    let timerInterval;
    Swal.fire({
        title: t('forberidenAlert.title'),
        html: t('forberidenAlert.desc'),
        timer: 2000,
        timerProgressBar: true,
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        },
        willClose: () => {
            clearInterval(timerInterval);
        }
    }).then((result) => {
        if (result.dismiss === Swal.DismissReason.timer) {
            cookies.remove('smh-admin:token');
            cookies.remove('isAuthed');
            location.href = "/login";
        }
    });
}