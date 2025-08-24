'use client'
import React, {useEffect, useRef, useState} from 'react';
import {Button, message} from 'antd';
import {Popconfirm} from 'antd';
import {http, Obj} from "@/api/http";
import { useRouter } from 'next/navigation';
import {PaginatedTable, PaginatedTableProps} from "@/components/paginatedTable"

interface DataType {
    id: number;
    username: string;
    name: string;
    password: string;
    phone: string;
    sex: string;
    idNumber: string;
    status: number;
    createTime: string | null;
    updateTime: string;
    createUser: number | null;
    updateUser: number;
}



export default function Employee() {
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);


    const [data, setData] = useState<DataType[]>([]);
    const [refreshFlag, setRefreshFlag] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalItems, setTotalItems] = useState(0);
    const employeeInput = useRef<HTMLInputElement>(null);

    const freezeOrActivateAccount = async (status: number, id: number)=> {
        const request: Obj = {
            method: 'POST',
            url: `/api/admin/employee/status/${status}`,
            params: {
                id: id
            }
        }
        const res = await http(request)
        if(res.ok){
            message.success('操作成功',1)
        }
        else{
            message.error('操作失败',1)
        }
        setRefreshFlag(!refreshFlag)
    }

    const fetchData = async () => {



        const request: Obj = {
            method: 'GET',
            url: '/api/admin/employee/page',
            params: {
                page: currentPage,
                pageSize: pageSize,
                    ...(employeeInput === null || employeeInput.current === null || employeeInput.current.value === '' ? {} : {name: employeeInput.current.value})
            }
        }
        const res = await http(request)
        console.log("fetch employee page", res)
        const data = await res.json().then(data => data)
        console.log("employee page data", data)
        setData(data.data.records)
        setTotalItems(data.data.total);
    }


    useEffect(() => {
        const userId = Number(localStorage.getItem('userId'));
        setCurrentUserId(userId);
        fetchData()
        }, [refreshFlag, currentPage, pageSize]
    )



    const router = useRouter()



    const columns = [
        {
            title: 'name',
            dataIndex: 'name',
            width: '15%',
            editable: true,
        },
        {
            title: 'username',
            dataIndex: 'username',
            width: '15%',
            editable: true,
        },
        {
            title: 'phone',
            dataIndex: 'phone',
            width: '15%',
            editable: true,
        },
        {
            title: 'account status',
            dataIndex: 'status',
            width: '15%',
            editable: true,
            render: (value: number) => {
                const isActive = value === 1;
                return (
                    <div className="flex items-center gap-2">
                      <span
                          className={`inline-block w-2 h-2 rounded-full ${
                              isActive ? 'bg-green-500' : 'bg-red-500'
                          }`}
                      ></span>
                    <span>{isActive ? 'active' : 'inactive'}</span>
                    </div>
                )
            },
        },
        {
            title: 'last operation time',
            dataIndex: 'updateTime',
            width: '25%',
            editable: true,
        },
        {
            title: 'operation',
            dataIndex: 'operation',
            render: (value: number, record: DataType) => {
                const isCurrentUser = record.id === currentUserId;

                return (
                    <div className="flex gap-2">
                        <Button
                            type="link"
                            onClick={() => router.push(`/employee/add?id=${record.id}`)}
                            disabled={isCurrentUser}
                        >
                            Update
                        </Button>

                        <Popconfirm
                            title= {record.status === 1 ? "Be sure to freeze this account?" :"Be sure to activate this account?"}
                            onConfirm={()=>freezeOrActivateAccount(record.status===1 ? 0 : 1,record.id)}
                            disabled={isCurrentUser}
                        >
                            <Button type="link" danger disabled={isCurrentUser}>
                                {record.status === 1 ? 'Freeze' : 'Activate'}
                            </Button>
                        </Popconfirm>
                    </div>

                );
            },
        },
    ];



    const tableProps: PaginatedTableProps<DataType> = {
        data,
        columns,
        total: totalItems,
        currentPage,
        pageSize,
        onPageChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size);
        },
    };

    return (
        <>
            <div  className="flex flex-wrap items-center justify-between gap-4 p-4">

                <div className="flex flex-wrap items-center gap-4 p-4">
                    <span className="text-sm text-gray-800">employee name:</span>
                    <input
                        className="border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Please enter emplyee name" ref={employeeInput}/>
                    <button onClick={fetchData} className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600">Search</button>
                </div>
                <div className="flex flex-wrap items-center gap-4 p-4">
                    <Button onClick={()=> router.push('/employee/add')} type="primary">Add Employee</Button>
                </div>
            </div>

            <PaginatedTable<DataType> {...tableProps} />
        </>

    );
};

