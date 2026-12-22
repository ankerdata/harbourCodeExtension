// Sample library of components: a dataset and fields bound to its columns

#xcommand DEFINE DATASET <oDs> TABLE <cTable> [KEY <cKey>] [<lAuto: AUTOINCREMENT>] ;
    => <oDs> := TDataSet():New( <cTable>, <cKey>, <.lAuto.> )

#xcommand REDEFINE DBGET [<oGet>] [DATASET <oDs>] [FIELD <cField>] [LABEL <cLabel>] [<lReq: REQUIRED>] ;
        ID <nId> OF <oDlg> ;
    => [<oGet> :=] TDbGet():ReDefine( <nId>, <oDlg>, <oDs>, <cField>, <cLabel>, <.lReq.> )

#xcommand REDEFINE SAVEBUTTON [<oBtn>] [DATASET <oDs>] ID <nId> OF <oDlg> ;
    => [<oBtn> :=] TSaveButton():ReDefine( <nId>, <oDlg>, <oDs> )
