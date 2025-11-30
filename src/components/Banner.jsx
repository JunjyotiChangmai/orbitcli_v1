import React from "react";
import { Static, Text } from "ink";
import Gradient from "ink-gradient";
import BigText from "ink-big-text";

const Banner = () => (
  <Static items={[{ id: 1 }]}>
    {item => (
      <React.Fragment key={item.id}>
        <Gradient name="cristal">
          <BigText text="Orbit CLI" />
        </Gradient>
        <Text>
          Welcome to OrbitCLI! Type your command or question (or type 'exit' to quit):
        </Text>
      </React.Fragment>
    )}
  </Static>
);

export default Banner;
