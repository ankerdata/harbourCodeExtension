// Sample library of EX components for the "Your first component" tutorial.

#ifndef _EX_CH
#define _EX_CH

#xcommand REDEFINE EXGET [<oGet>] ;
                   [LABEL <cLabel>] ;
                   [<lReq: REQUIRED>] ;
                   [VALID <uValid>] ;
                   ID <nId> OF <oDlg> ;
    => [<oGet> :=] TExGet():ReDefine( <nId>, <oDlg>,, <cLabel>, <.lReq.> )

#xcommand DEFINE EXDATASET <oDs> ;
                 TABLE <cTable> ;
                 [KEY <cKey>] ;
                 [<lAuto: AUTOINCREMENT>] ;
    => <oDs> := TExDataSet():New( <cTable>, <cKey>, <.lAuto.> )

#endif
