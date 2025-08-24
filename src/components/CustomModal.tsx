import React, {useEffect} from 'react';
import {Button, FormInstance, Input, message, Modal} from 'antd';
import {Form} from "antd";

export type ModalType = {
    buttonExisted: boolean
    buttonText?: string;
    modalTitle: string;
    modalContent: {title: string, value: string }[];
    modalStatus: boolean;
    setModalStatus: (status: boolean) => void;
    initialData?: unknown;
    activeFunc: (form: FormInstance<any>) => Promise<any>;
}


export default function CustomModal(props: ModalType){

    const { buttonExisted,buttonText, modalTitle, modalContent, modalStatus, setModalStatus, initialData, activeFunc } = props

    const [form] = Form.useForm();

    const showModal = () => {
        setModalStatus(true);
    };

    const handleOk = () => {
        const upload = async () => {
            try{
                await form.validateFields()
                await activeFunc(form);
                form.resetFields()
                setModalStatus(false)
            }
            catch (err){
                message.error(`提交失败 ${err}`,1)
            }
        }

        upload()
    };

    const handleCancel = () => {
        form.resetFields();
        setModalStatus(false);
    };

    useEffect(()=>{
        if(initialData){
            form.setFieldsValue(initialData);
        }
    })



    return (
        <>
            {buttonExisted? <Button type="primary" onClick={showModal}>
                {buttonText}
            </Button> : <></>}

            <Modal
                title={modalTitle}
                open={modalStatus}
                onOk={handleOk}
                onCancel={handleCancel}
            >
                <Form
                    form={form}
                    layout="vertical"
                >
                    {modalContent.map((item) => (
                        <Form.Item
                            key={item.title}
                            name={item.value}
                            label={item.title}
                            rules={[{ required: true, message: `${item.title} is required` }]}
                        >
                            <Input />
                        </Form.Item>
                    ))}
                </Form>
            </Modal>
        </>
    );
};
