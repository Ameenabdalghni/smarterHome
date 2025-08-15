import React, { useEffect, useRef, useState } from "react";
import "suneditor/dist/css/suneditor.min.css";
import dynamic from 'next/dynamic'
import { Ar } from "@/utils/lang/ar";
import { useRouter } from "next/router";


const Editor = dynamic(
    import('suneditor-react').then((SunEditor) => {
        return SunEditor
    }),
    {
        ssr: false,
        loading: () => <p>Loading ...</p>,
    },
)


export const TextEditor = ({ value, onChange }) => {
    const router = useRouter();
    const { locale } = router;

    const onChangeHandler = (content) => {
        onChange(content);
    };

    const imageUploadHandler = (xmlHttpRequest, info, core, uploadHandler) => {
        const reader = new FileReader();

        reader.onload = function (e) {
            const base64 = e.target.result;
            core.insertImage(base64, null, info.altText);
            if (typeof uploadHandler === "function") {
                uploadHandler();
            }
        };

        const file = info.uploadFile;
        if (file) {
            reader.readAsDataURL(file);
        }
    };


    const editorOptions = {
        height: 200,
        buttonList: [
            ["undo", "redo"],
            ["removeFormat"],
            ["bold", "underline", "italic", "fontSize"],
            ["fontColor", "hiliteColor"],
            ["align", "horizontalRule", "list"],
            ["table", "link"],
            ["image"]
        ],
        fontSize: [12, 14, 16, 18, 20],
        colorList: [
            [
                "#86D03B",
                "#4A9400",
                "#828282",
                "#FF5400",
                "#676464",
                "#F1F2F4",
                "#FF9B00",
                "#F00",
                "#fa6e30",
                "#000",
                "rgba(255, 153, 0, 0.1)",
                "#FF6600",
                "#0099FF",
                "#74CC6D",
                "#FF9900",
                "#CCCCCC"
            ]
        ],
        imageUploadHandler,
    };


    return (
        <div className="editorView">
            <Editor
                setContents={value}
                setOptions={editorOptions}
                lang={locale === 'ar' ? Ar : null}
                onChange={onChangeHandler}

            />
        </div>
    );
};