import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  Pressable,
  ImageErrorEvent,
} from "react-native";
import { useAppDispatch, useAppSelector } from "../../Redux/hooks";
import { CastMember } from "../../Types/AppTypes";
import { GlobalColors, GlobalStyles, Sizes } from "../../Util/GlobalStyles";
import { AppRoutes } from "../../Util/Routes";

import { refreshAccessToken } from "../../Util/RefreshAccessToken";
import { API_URI } from "../../Util/Config";
import { GET_SHOW_ASYNC } from "../../Redux/show";
const { width } = Dimensions.get("window");

interface Props {
  castMember: CastMember;
}

const image_size = 110;

const CastMemberSmall = ({ castMember }: Props) => {
  const navigation = useNavigation<StackNavigationProp<AppRoutes, "Cast">>();
  const showId = useAppSelector((s) => s.show._id);
  const dispatch = useAppDispatch();
  const [failed, setFailed] = useState(false);

  const onError = () => {
    if (!failed) {
      setFailed(true);
      dispatch(GET_SHOW_ASYNC({ showId }));
    }
  };

  return (
    <Pressable
      style={styles.container}
      onPress={() => navigation.navigate("CastProfile", { _id: castMember._id })}
    >
      <View style={{ flexDirection: "row", marginBottom: Sizes.s }}>
        <Image
          key={`Image-${failed}`}
          source={
            castMember.imageUrls?.length
              ? {
                  uri: `${API_URI}/images/${castMember.imageUrls[0]}`,
                }
              : require("../../Assets/placeholder_headshot.png")
          }
          style={styles.image}
          onError={onError}
        />
        <View style={styles.text_right}>
          <Text style={GlobalStyles.text_label}>Role:</Text>
          <Text style={GlobalStyles.text_medium}>{castMember.role}</Text>
          <Text style={GlobalStyles.text_label}>Name:</Text>
          <Text style={GlobalStyles.text_medium}>{castMember.name}</Text>
        </View>
      </View>
      <View style={styles.notesSection}>
        <Text style={GlobalStyles.text_label}>Notes:</Text>
        <Text style={GlobalStyles.text_small}>{castMember.notes}</Text>
      </View>
    </Pressable>
  );
};

export default CastMemberSmall;

const styles = StyleSheet.create({
  container: {
    width,
    padding: Sizes.m,
    borderBottomColor: GlobalColors.text_primary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    paddingHorizontal: Sizes.m,
  },
  image: {
    height: image_size,
    width: image_size,
    borderRadius: Sizes.s,
    borderColor: GlobalColors.text_primary,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: "grey",
  },
  text_right: {
    paddingLeft: Sizes.m,
    justifyContent: "space-evenly",
  },
  notesSection: {
    height: 30,
  },
});
