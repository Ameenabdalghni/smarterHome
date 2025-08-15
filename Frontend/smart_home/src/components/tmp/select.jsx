import { useTranslation } from 'next-i18next';
import React from 'react'
import Select from 'react-select'

const SelectView = (props) => {
    const { t } = useTranslation('home');
    const primary = '#64ab75'
    const primary25 = '#8ec09a'

    return (
        <div style={{ zIndex: 9999, position: 'relative' }}>
            <Select
                isClearable={true}
                value={props.value}
                onChange={props.onChange}
                onMenuScroll={props.onMenuScroll}
                // className='mt-1'
                options={props.options}
                onInputChange={props.onInputChange}
                inputValue={props.inputValue}
                placeholder={props.placeholder ?? t('select')}
                styles={{
                    control: (baseStyles, state) => ({
                        ...baseStyles,
                        transition: "all .3s",
                        borderWidth: state.isFocused ? 1 : 1,
                        borderColor: state.isFocused ? primary : "#ced4da",
                        boxShadow: "unset",
                        fontWeight: 300,
                        fontSize: 14,
                        paddingTop: 2,
                        // marginBottom: 20,
                        paddingBottom: 2,
                    }),
                    option: (baseStyles, state) => ({
                        ...baseStyles,
                        fontWeight: 300,
                        fontSize: 14,
                    })
                }}
                theme={(theme) => ({
                    ...theme,
                    borderRadius: 6,
                    colors: {
                        ...theme.colors,
                        primary25: primary25,
                        primary: primary,
                    },
                })}
            />
        </div>
    )
}

export default SelectView