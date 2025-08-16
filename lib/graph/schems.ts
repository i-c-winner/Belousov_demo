const shemes = {
  querySchemes: {
    getPanelData: `
    query getPanelData($modeType: ModeType!, $panelType: PanelType!, $sectionIds: [Int]! ) {
      getPanelData(modeType: $modeType, panelType: $panelType, sectionIds: $sectionIds) {
      modeType
      panelType
      sectionIds
       rows {
          factValue
          planValue
          time
          sumFactValue
          sumPlanValue
          trendValue
        }
        valueLabels{
          factValue
          planValue
          sumFactValue
          sumPlanValue
          trendValue
        }
      }
    } 
    `,
    getPanelSectionGroups: `
    query getPanelSectionGroups ($panelType: PanelType!) {
      getPanelSectionGroups(panelType: $panelType) {
        panelType
        sectionGroups {
          groupName
          sectionIds
        }
        }
    }`,
    getPanels: `
    query getPanels {
      getPanels { 
        panelTitle
        panelType    
    } 
    }
    `,
    getCurrentUser: `
      query getCurrentUser {
          getCurrentUser {
          ...on CurrentUserError {
            error
            errorType
          }
          ... on CurrentUserSuccess {
            sessionId
            userId
            userName
          }
        }
        }
    `,
    getUsers: `
    query getUsers {
      getUsers {
       userId
       userName
        }
    }`,
  },
  mutationSchemes: {
    refreshTokens: `
    mutation refreshTokens($refreshToken: String!) {
      refreshTokens(refreshToken: $refreshToken) {
        ... on RefreshTokensSuccess {        
        accessToken
        refreshToken
        sessionId
        userId
          }
        ...  on RefreshTokensError {
        error
        errorType
          }
        }
      }
      `,
    logoutUser: `
      mutation logoutUser {
       logoutUser{
      ... on LogoutUserError {
      error
      errorType
    }
    ... on LogoutUserSuccess {
      sessionId
      userId
    }
       }
      }
    `,
    loginUser: `
    mutation loginUser($userId: Int!, $password: String!){
       loginUser(password: $password, userId: $userId) {
      ... on LoginUserSuccess {
       __typename
         userId
         sessionId
         accessToken
         refreshToken
    }
    ... on LoginUserError {
       __typename
         userId
         errorType
         error
    }
            }
        }
    `,

    submitComment: `
        mutation submitComment($content: String!, $topicName: String!){
        submitComment(content: $content, topicName: $topicName) {
         body
         id
         insertedAt
         topicName
        }
      }
     }
    `,
  },
  subscriptionsSchemes: {
    subscriptions: `
      subscription commentAdded($topicName: String!) {
        commentAdded(topicName: $topicName) {
          body
          id
          insertedAt
          topicName
        }    
      }
    `,
  },
};

export { shemes };
