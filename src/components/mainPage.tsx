'use client'
import React, {useEffect, useState} from 'react';
import {
    ContainerFilled, DatabaseFilled,
    FundFilled, GiftFilled,
    HomeFilled,
    MenuFoldOutlined,
    MenuUnfoldOutlined, ShoppingFilled,
    UsergroupDeleteOutlined,
} from '@ant-design/icons';

import { Button, Layout, Menu, theme } from 'antd';

import { useRouter } from 'next/navigation';

import { usePathname } from 'next/navigation';

const { Header, Sider, Content } = Layout;

const sidebarItems = [{
    key: '/dashboard',
    icon: <HomeFilled />,
    label: '工作台',
}, {
    key: '/statistics',
    icon: <FundFilled />,
    label: '数据统计',
}, {
    key: '/order',
    icon: <ContainerFilled />,
    label: '订单管理',
}, {
    key: '/setmeal',
    icon: <GiftFilled />,
    label: '套餐管理',
}, {
    key: '/dish',
    icon: <ShoppingFilled />,
    label: '菜品管理',
}, {
    key: '/category',
    icon: <DatabaseFilled />,
    label: '分类管理',
}, {
    key: '/employee',
    icon: <UsergroupDeleteOutlined />,
    label: '员工管理',
}
]

export default function MainPage({
                                            children,
                                        }: Readonly<{
    children: React.ReactNode;
}>) {
    const [collapsed, setCollapsed] = useState(false);
    const [storeState, setStoreState] = useState(true);
    const pathname = usePathname();

    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    const router = useRouter();

    const handleMenuClick = (e: { key: string }) => {
        router.push(e.key);
    };

    const [animateClass, setAnimateClass] = useState('');

    useEffect(() => {

        setAnimateClass('page-transition-enter');

        const timeout = setTimeout(() => {
            setAnimateClass('');
        }, 500);

        return () => clearTimeout(timeout);
    }, [pathname]);



    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider trigger={null} collapsible collapsed={collapsed}>
                <div className="demo-logo-vertical p-4" />
                <Menu
                    className="!space-y-4"
                    theme="dark"
                    mode="inline"
                    defaultSelectedKeys={['/dashboard']}
                    selectedKeys={[pathname]}
                    items={sidebarItems}
                    onClick={handleMenuClick}
                />
            </Sider>
            <Layout>
                <Header className="flex items-center justify-between px-6" style={{ padding: 0, background: colorBgContainer }}>
                    <div className="flex items-center gap-4">
                    <Button
                        type="text"
                        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                        onClick={() => setCollapsed(!collapsed)}
                        style={{
                            fontSize: '16px',
                            width: 64,
                            height: 64,
                        }}
                    />
                        <div className={`px-2 py-0.5 rounded text-white text-sm flex items-center justify-center ${storeState ? 'bg-green-500' : 'bg-red-500'}`}>
                            {storeState? 'OPEN' : 'CLOSED'}
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button onClick={()=> setStoreState(!storeState)}>调整状态</Button>
                    </div>

                </Header>
                <Content
                    style={{
                        margin: '24px 16px',
                        padding: 24,
                        minHeight: 280,
                        background: colorBgContainer,
                        borderRadius: borderRadiusLG,
                    }}
                >
                    <div className={animateClass}>
                        {children}
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};
