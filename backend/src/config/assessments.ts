export const assessmentConfigs: Record<string, any> = {
    as_hr_02: {
        title: "Health & Fitness Assessment",
        sections: [
            {
                title: 'Key Body Vitals',
                fields: [
                    { label: 'Heart Rate', path: 'vitalsMap.vitals.heart_rate' },
                    { label: 'BP Systolic', path: 'vitalsMap.vitals.bp_sys' },
                    { label: 'BP Diastolic', path: 'vitalsMap.vitals.bp_dia' },
                ]
            },
            {
                title: 'Body Composition',
                fields: [
                    { label: 'BMI', path: 'bodyCompositionData.BMI' },
                    { label: 'Weight', path: 'weight' }
                ]
            },
            {
                title: 'Fitness Levels',
                fields: [
                    { label: 'Jog Test Time (id=235)', path: "$.exercises[?(@.id==235)].setList[0].time" }
                ]
            }
        ]
    },
    as_card_01: {
        title: 'Cardiac Assessment',
        sections: [
            {
                title: 'Key Body Vitals',
                fields: [
                    { label: 'Heart Rate', path: 'vitalsMap.vitals.heart_rate' },
                    { label: 'BP Systolic', path: 'vitalsMap.vitals.bp_sys' }
                ]
            },
            {
                title: 'Cardiovascular Endurance',
                fields: [
                    { label: 'Jog Test Time (id=235)', path: "$.exercises[?(@.id==235)].setList[0].time" }
                ]
            }
        ]
    }
};
    
