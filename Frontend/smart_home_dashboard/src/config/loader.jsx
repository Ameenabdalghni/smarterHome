import { useTranslation } from "next-i18next";
import toast, { Toaster } from "react-hot-toast";
import PulseLoader from "react-spinners/PulseLoader";

export const Loader = () => {
    const { t: a } = useTranslation('home');

    toast((t) => (
        <span className="loadingToast">
            <PulseLoader size={6} color="#1B3250" />
            {a('loader')}
        </span>
    ))
}
